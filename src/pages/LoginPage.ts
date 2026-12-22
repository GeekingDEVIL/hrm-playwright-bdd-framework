import { Locator, Page } from "@playwright/test";
import { expect } from "../support/expect";
import { routes } from "../config/env";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly loginButton: Locator;
  private readonly title: Locator;
  private readonly errorAlert: Locator;
  private readonly fieldErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.locator("input[name='username']");
    this.password = page.locator("input[name='password']");
    this.loginButton = page.locator("button[type='submit']");
    this.title = page.locator("h5.orangehrm-login-title");
    this.errorAlert = page.locator(".oxd-alert-content-text");
    this.fieldErrors = page.locator(".oxd-input-field-error-message");
  }

  async open(): Promise<void> {
    await this.goto(routes.login);
    await expect(this.username).toBeVisible();
  }

  async loginAs(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async submitEmptyForm(): Promise<void> {
    await this.loginButton.click();
  }

  async getErrorAlertText(): Promise<string> {
    await expect(this.errorAlert).toBeVisible();
    return (await this.errorAlert.innerText()).trim();
  }

  async getFieldValidationMessages(): Promise<string[]> {
    await expect(this.fieldErrors.first()).toBeVisible();
    return (await this.fieldErrors.allInnerTexts()).map((t) => t.trim());
  }

  async expectDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/);
    await expect(this.title).toBeVisible();
    await expect(this.username).toBeVisible();
  }
}
