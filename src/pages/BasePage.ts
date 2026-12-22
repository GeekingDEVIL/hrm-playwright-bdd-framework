import { Locator, Page } from "@playwright/test";
import { expect } from "../support/expect";
import { env } from "../config/env";

/** Common page behaviour. Page objects never expose raw locators to step definitions. */
export abstract class BasePage {
  protected readonly moduleTitle: Locator;
  protected readonly toastMessage: Locator;
  protected readonly loader: Locator;
  protected readonly formLoader: Locator;

  protected constructor(protected readonly page: Page) {
    this.moduleTitle = page.locator("h6.oxd-topbar-header-breadcrumb-module");
    this.toastMessage = page.locator(".oxd-toast-content .oxd-text--toast-message");
    this.loader = page.locator(".oxd-loading-spinner");
    this.formLoader = page.locator(".oxd-form-loader");
  }

  /** After a successful login OrangeHRM redirects away from /auth/login; wait for that before navigating on. */
  protected async waitForAuthenticated(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/login/, { timeout: env.timeouts.navigation });
  }

  protected async goto(path: string): Promise<void> {
    await this.page.goto(`${env.baseUrl}${path}`, { waitUntil: "domcontentloaded" });
  }

  /**
   * OrangeHRM shows a full-page spinner while a page loads and a form-level loader while a form
   * fetches its dropdown data; input typed before the form loader disappears is lost on re-render.
   */
  protected async waitForLoader(): Promise<void> {
    await expect(this.loader).toHaveCount(0, { timeout: env.timeouts.navigation });
    await expect(this.formLoader).toHaveCount(0, { timeout: env.timeouts.navigation });
  }

  /**
   * Fills a field and verifies the value stuck. OrangeHRM forms show a loader shortly after they
   * render and re-render when it finishes, which wipes anything typed in between, so retry.
   */
  protected async fillStable(locator: Locator, value: string, attempts = 3): Promise<void> {
    for (let attempt = 1; attempt <= attempts; attempt++) {
      await this.waitForLoader();
      await locator.fill(value);
      await this.waitForLoader();
      try {
        await expect(locator).toHaveValue(value, { timeout: 2_000 });
        return;
      } catch {
        // value was reset by a re-render; loop and try again
      }
    }
    throw new Error(`Could not fill "${value}" after ${attempts} attempts`);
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
