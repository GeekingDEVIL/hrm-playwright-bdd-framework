import { Locator, Page } from "@playwright/test";
import { expect } from "../support/expect";
import { routes } from "../config/env";
import { EmployeeData } from "../utils/dataGenerator";
import { BasePage } from "./BasePage";

/** PIM module: employee list, employee search and the Add Employee form. */
export class PimPage extends BasePage {
  private readonly addButton: Locator;
  private readonly firstName: Locator;
  private readonly middleName: Locator;
  private readonly lastName: Locator;
  private readonly employeeIdInput: Locator;
  private readonly saveButton: Locator;
  private readonly personalDetailsHeader: Locator;
  private readonly searchEmployeeId: Locator;
  private readonly searchEmployeeName: Locator;
  private readonly searchButton: Locator;
  private readonly recordsFoundLabel: Locator;
  private readonly tableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByRole("button", { name: "Add" });
    this.firstName = page.locator("input[name='firstName']");
    this.middleName = page.locator("input[name='middleName']");
    this.lastName = page.locator("input[name='lastName']");
    // Employee Id field (same markup on the Add form and on the search filter)
    this.employeeIdInput = page
      .locator(".oxd-input-group", { has: page.getByText("Employee Id", { exact: true }) })
      .locator("input");
    this.saveButton = page.locator("button[type='submit']");
    this.personalDetailsHeader = page.locator(".orangehrm-edit-employee-name h6");
    this.searchEmployeeId = this.employeeIdInput;
    this.searchEmployeeName = page
      .locator(".oxd-input-group", { has: page.getByText("Employee Name", { exact: true }) })
      .locator("input");
    this.searchButton = page.locator("button[type='submit']");
    this.recordsFoundLabel = page.locator(".orangehrm-horizontal-padding span.oxd-text--span");
    this.tableRows = page.locator(".oxd-table-body .oxd-table-card");
  }

  async openEmployeeList(): Promise<void> {
    await this.waitForAuthenticated();
    await this.goto(routes.pimEmployeeList);
    await this.waitForLoader();
    await expect(this.addButton).toBeVisible();
  }

  async addEmployee(employee: EmployeeData): Promise<void> {
    await this.addButton.click();
    await this.waitForLoader();
    await expect(this.firstName).toBeVisible();
    await this.fillStable(this.firstName, employee.firstName);
    if (employee.middleName) await this.fillStable(this.middleName, employee.middleName);
    await this.fillStable(this.lastName, employee.lastName);
    await this.fillStable(this.employeeIdInput, employee.employeeId);
    await this.saveButton.click();
    await expect(this.page).toHaveURL(/\/pim\/viewPersonalDetails/);
    await this.waitForLoader();
  }

  async getPersonalDetailsHeaderName(): Promise<string> {
    await expect(this.personalDetailsHeader).not.toBeEmpty();
    return (await this.personalDetailsHeader.innerText()).trim();
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.fillStable(this.searchEmployeeId, employeeId);
    await this.searchButton.click();
    await this.waitForLoader();
  }

  async searchByEmployeeName(name: string): Promise<void> {
    await this.fillStable(this.searchEmployeeName, name);
    await this.searchButton.click();
    await this.waitForLoader();
  }

  async getRecordsFoundText(): Promise<string> {
    await expect(this.recordsFoundLabel).toBeVisible();
    return (await this.recordsFoundLabel.innerText()).trim();
  }

  /** Number announced by the "(n) Record(s) Found" label; 0 for "No Records Found". */
  async getRecordsFoundCount(): Promise<number> {
    const label = await this.getRecordsFoundText();
    if (label.toLowerCase().startsWith("no ")) return 0;
    return Number(label.replace(/\D+/g, ""));
  }

  async getTableRows(): Promise<string[][]> {
    const rows = await this.tableRows.all();
    const result: string[][] = [];
    for (const row of rows) {
      result.push((await row.locator(".oxd-table-cell").allInnerTexts()).map((t) => t.trim()));
    }
    return result;
  }
}
