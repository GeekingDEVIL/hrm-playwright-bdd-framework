import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "../support/expect";
import { CustomWorld } from "../support/world";
import { fullName, generateEmployee } from "../utils/dataGenerator";

Given("the user opens the PIM employee list", async function (this: CustomWorld) {
  await this.pimPage.openEmployeeList();
});

When("the user adds a new employee with generated details", async function (this: CustomWorld) {
  this.employee = generateEmployee();
  await this.attach(JSON.stringify(this.employee, null, 2), "application/json");
  await this.pimPage.addEmployee(this.employee);
});

Then("the personal details page should show the new employee's name", async function (this: CustomWorld) {
  expect(await this.pimPage.getPersonalDetailsHeaderName()).toBe(fullName(this.requireEmployee()));
});

When(
  "the user searches the employee list by employee id {string}",
  async function (this: CustomWorld, employeeId: string) {
    await this.pimPage.searchByEmployeeId(employeeId);
  },
);

When("the user searches the employee list by the created employee's id", async function (this: CustomWorld) {
  await this.pimPage.searchByEmployeeId(this.requireEmployee().employeeId);
});

Then("the employee list should show {string}", async function (this: CustomWorld, label: string) {
  expect(await this.pimPage.getRecordsFoundText()).toBe(label);
});

Then(
  "the employee list should show exactly {int} record(s)",
  async function (this: CustomWorld, count: number) {
    expect(await this.pimPage.getRecordsFoundCount()).toBe(count);
  },
);

Then(
  "the employee list should contain the created employee's first and last name",
  async function (this: CustomWorld) {
    const rows = await this.pimPage.getTableRows();
    const employee = this.requireEmployee();
    const present = rows.some(
      (cells) =>
        cells.some((c) => c.includes(employee.firstName)) && cells.some((c) => c.includes(employee.lastName)),
    );
    expect(present, `employee ${fullName(employee)} not found in ${JSON.stringify(rows)}`).toBe(true);
  },
);
