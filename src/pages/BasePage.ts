import { Locator, Page, expect } from "@playwright/test";
import { env } from "../config/env";

/** Common page behaviour. Page objects never expose raw locators to step definitions. */
export abstract class BasePage {
  protected readonly moduleTitle: Locator;
  protected readonly toastMessage: Locator;
  protected readonly loader: Locator;

  protected constructor(protected readonly page: Page) {
    this.moduleTitle = page.locator("h6.oxd-topbar-header-breadcrumb-module");
    this.toastMessage = page.locator(".oxd-toast-content .oxd-text--toast-message");
    this.loader = page.locator(".oxd-loading-spinner");
  }

  protected async goto(path: string): Promise<void> {
    await this.page.goto(`${env.baseUrl}${path}`, { waitUntil: "domcontentloaded" });
  }

  /** OrangeHRM shows a full-page spinner while loading data; wait for it to go away. */
  protected async waitForLoader(): Promise<void> {
    await expect(this.loader).toHaveCount(0, { timeout: env.timeouts.navigation });
  }

  async getModuleTitle(): Promise<string> {
    await expect(this.moduleTitle).toBeVisible();
    return (await this.moduleTitle.innerText()).trim();
  }

  async getToastMessage(): Promise<string> {
    await expect(this.toastMessage).toBeVisible();
    return (await this.toastMessage.innerText()).trim();
  }

  url(): string {
    return this.page.url();
  }
}
