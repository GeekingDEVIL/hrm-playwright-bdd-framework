import { DataTable, Then, When } from "@cucumber/cucumber";
import { expect } from "../support/expect";
import { CustomWorld } from "../support/world";

Then("the dashboard should be displayed", async function (this: CustomWorld) {
  await this.dashboardPage.expectDisplayed();
});

Then("the top bar should show the module {string}", async function (this: CustomWorld, module: string) {
  expect(await this.dashboardPage.getModuleTitle()).toBe(module);
});

Then(
  "the following widgets should be visible on the dashboard:",
  async function (this: CustomWorld, table: DataTable) {
    const expected = table.raw().map((row) => row[0]);
    const actual = await this.dashboardPage.getWidgetNames();
    for (const widget of expected) {
      expect(actual, `widget "${widget}" missing; visible: ${actual.join(" | ")}`).toContain(widget);
    }
  },
);

When(
  "the user opens the {string} module from the side menu",
  async function (this: CustomWorld, module: string) {
    await this.dashboardPage.openModule(module);
  },
);

When("the user searches the side menu for {string}", async function (this: CustomWorld, query: string) {
  await this.dashboardPage.searchMenu(query);
});

Then("every visible menu item should contain {string}", async function (this: CustomWorld, fragment: string) {
  const items = await this.dashboardPage.getVisibleMenuItems();
  expect(items.length, "menu search returned no items").toBeGreaterThan(0);
  for (const item of items) {
    expect(item.toLowerCase(), `menu item "${item}"`).toContain(fragment.toLowerCase());
  }
});
