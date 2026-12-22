import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "../support/expect";
import { CustomWorld } from "../support/world";
import { generateEmployee } from "../utils/dataGenerator";

// ---------- session ----------

Given("an authenticated admin API session", async function (this: CustomWorld) {
  await this.api.loginAsAdmin();
});

Given("no API session is established", async function (this: CustomWorld) {
  expect(this.api.isAuthenticated).toBe(false);
});

// ---------- employees ----------

When(
  "the client requests the employee list with limit {int}",
  async function (this: CustomWorld, limit: number) {
    await this.recordResponse(await this.employees.list(limit));
  },
);

const createEmployee = async (
  world: CustomWorld,
  overrides: Partial<ReturnType<typeof generateEmployee>> = {},
) => {
  world.employee = { ...generateEmployee(), ...overrides };
  const response = await world.recordResponse(await world.employees.create(world.employee));
  if (response.ok()) {
    world.employeeEmpNumber = world.jsonPath<number>("data.empNumber");
    world.createdEmpNumbers.push(world.employeeEmpNumber);
  }
};

When("the client creates an employee with generated details", async function (this: CustomWorld) {
  await createEmployee(this);
});

Given("an employee has been created through the API", async function (this: CustomWorld) {
  await createEmployee(this);
  expect(this.requireResponse().status(), "employee creation status").toBe(200);
});

When("the client creates an employee with an empty first name", async function (this: CustomWorld) {
  await createEmployee(this, { firstName: "" });
});

When("the client fetches the created employee by empNumber", async function (this: CustomWorld) {
  await this.recordResponse(await this.employees.getByEmpNumber(this.requireEmpNumber()));
});

When(
  "the client fetches the employee with empNumber {int}",
  async function (this: CustomWorld, empNumber: number) {
    await this.recordResponse(await this.employees.getByEmpNumber(empNumber));
  },
);

When(
  "the client updates the created employee's last name to {string}",
  async function (this: CustomWorld, lastName: string) {
    this.employee = { ...this.requireEmployee(), lastName };
    await this.recordResponse(
      await this.employees.updatePersonalDetails(this.requireEmpNumber(), this.employee),
    );
  },
);

When("the client deletes the created employee", async function (this: CustomWorld) {
  await this.recordResponse(await this.employees.delete([this.requireEmpNumber()]));
  this.createdEmpNumbers.length = 0;
});

When("the client searches employees by the created employee's id", async function (this: CustomWorld) {
  await this.recordResponse(await this.employees.searchByEmployeeId(this.requireEmployee().employeeId));
});

// ---------- users ----------

When(
  "the client requests the system user list with limit {int}",
  async function (this: CustomWorld, limit: number) {
    await this.recordResponse(await this.users.list(limit));
  },
);

Then(
  "the response should include a user with username {string}",
  async function (this: CustomWorld, username: string) {
    const usernames = this.jsonPath<Array<{ userName: string }>>("data").map((u) => u.userName);
    expect(usernames).toContain(username);
  },
);

// ---------- generic assertions ----------

Then("the response status code should be {int}", async function (this: CustomWorld, expected: number) {
  const response = this.requireResponse();
  expect(response.status(), `body: ${JSON.stringify(this.lastResponseBody).slice(0, 500)}`).toBe(expected);
});

Then("the response status code should be one of {string}", async function (this: CustomWorld, codes: string) {
  const allowed = codes.split(",").map((c) => Number(c.trim()));
  expect(allowed).toContain(this.requireResponse().status());
});

Then("the response should contain at most {int} employees", async function (this: CustomWorld, max: number) {
  expect(this.jsonPath<unknown[]>("data").length).toBeLessThanOrEqual(max);
});

Then("the response should contain {int} employees", async function (this: CustomWorld, count: number) {
  expect(this.jsonPath<unknown[]>("data")).toHaveLength(count);
});

Then(
  "every employee in the response should have an {string}",
  async function (this: CustomWorld, field: string) {
    const data = this.jsonPath<Array<Record<string, unknown>>>("data");
    expect(data.length, "response contained no employees").toBeGreaterThan(0);
    for (const employee of data) expect(employee[field], `missing ${field}`).toBeDefined();
  },
);

Then("the response should echo the employee's first and last name", async function (this: CustomWorld) {
  const employee = this.requireEmployee();
  expect(this.jsonPath<string>("data.firstName")).toBe(employee.firstName);
  expect(this.jsonPath<string>("data.lastName")).toBe(employee.lastName);
});

Then(
  "the response field {string} should be {string}",
  async function (this: CustomWorld, path: string, expected: string) {
    expect(String(this.jsonPath(path))).toBe(expected);
  },
);

Then(
  "the response field {string} should equal the created employee's id",
  async function (this: CustomWorld, path: string) {
    expect(this.jsonPath<string>(path)).toBe(this.requireEmployee().employeeId);
  },
);

Then(
  "the response field {string} should equal the created employee's first name",
  async function (this: CustomWorld, path: string) {
    expect(this.jsonPath<string>(path)).toBe(this.requireEmployee().firstName);
  },
);

Then(
  "the response should match the JSON schema {string}",
  async function (this: CustomWorld, schemaFile: string) {
    // Lightweight structural validation without an extra dependency: required top-level keys and item keys.
    const { schemas } = await import("../utils/schemas");
    const schema = schemas[schemaFile];
    if (!schema) throw new Error(`Unknown schema ${schemaFile}`);
    const body = this.lastResponseBody as Record<string, unknown>;
    for (const key of schema.required) expect(body, `missing top-level "${key}"`).toHaveProperty(key);
    const data = body.data as Array<Record<string, unknown>>;
    expect(Array.isArray(data)).toBe(true);
    for (const item of data) {
      for (const [field, type] of Object.entries(schema.item)) {
        const value = item[field];
        const ok = type.includes("null") && value === null ? true : (type as string[]).includes(typeof value);
        expect(ok, `field "${field}" expected ${type.join("|")} but got ${JSON.stringify(value)}`).toBe(true);
      }
    }
  },
);
