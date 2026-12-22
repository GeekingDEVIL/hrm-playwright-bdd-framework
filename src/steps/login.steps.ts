import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "../support/expect";
import { env } from "../config/env";
import { CustomWorld } from "../support/world";

Given("the user is on the OrangeHRM login page", async function (this: CustomWorld) {
  await this.loginPage.open();
});

When("the user logs in with valid admin credentials", async function (this: CustomWorld) {
  await this.loginPage.loginAs(env.admin.username, env.admin.password);
});

When(
  "the user logs in with username {string} and password {string}",
  async function (this: CustomWorld, username: string, password: string) {
    await this.loginPage.loginAs(username, password);
  },
);

When("the user submits the login form without credentials", async function (this: CustomWorld) {
  await this.loginPage.submitEmptyForm();
});

When("the user logs out", async function (this: CustomWorld) {
  await this.dashboardPage.logout();
});

Then("the error alert {string} should be displayed", async function (this: CustomWorld, expected: string) {
  expect(await this.loginPage.getErrorAlertText()).toBe(expected);
});

Then(
  "the {string} validation message should be shown for {int} fields",
  async function (this: CustomWorld, message: string, count: number) {
    const messages = await this.loginPage.getFieldValidationMessages();
    expect(messages, `validation messages: ${messages.join(", ")}`).toHaveLength(count);
    for (const m of messages) expect(m).toBe(message);
  },
);

Then("the login page should be displayed", async function (this: CustomWorld) {
  await this.loginPage.expectDisplayed();
});
