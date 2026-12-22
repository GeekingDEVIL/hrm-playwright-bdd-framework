import { Locator, Page } from "@playwright/test";
import { expect } from "../support/expect";
import { BasePage } from "./BasePage";

export class DashboardPage extends BasePage {
  private readonly widgetNames: Locator;
  private readonly userDropdown: Locator;
  private readonly userDropdownName: Locator;
  private readonly logoutLink: Locator;
  private readonly menuSearch: Locator;
  private readonly menuItems: Locator;

  constructor(page: Page) {
    super(page);
    this.widgetNames = page.locator(".orangehrm-dashboard-widget-name p");
    this.userDropdown = page.locator(".oxd-userdropdown-tab");
    this.userDropdownName = page.locator("p.oxd-userdropdown-name");
    this.logoutLink = page.getByRole("menuitem", { name: "Logout" });
    this.menuSearch = page.locator(".oxd-main-menu-search input");
    this.menuItems = page.locator("a.oxd-main-menu-item span");
  }

  async expectDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard/);
    await expect(this.moduleTitle).toHaveText("Dashboard");
  }

  async getWidgetNames(): Promise<string[]> {
    await this.waitForLoader();
    await expect(this.widgetNames.first()).toBeVisible();
    return (await this.widgetNames.allInnerTexts()).map((t) => t.trim());
  }

  async getLoggedInUserName(): Promise<string> {
    await expect(this.userDropdownName).toBeVisible();
    return (await this.userDropdownName.innerText()).trim();
  }

  async openModule(moduleName: string): Promise<void> {
    await this.page
      .locator("a.oxd-main-menu-item", { hasText: new RegExp(`^\\s*${moduleName}\\s*$`) })
      .click();
    await this.waitForLoader();
  }

  async searchMenu(query: string): Promise<void> {
    await this.menuSearch.fill(query);
  }

  async getVisibleMenuItems(): Promise<string[]> {
    const items = await this.menuItems.all();
    const visible: string[] = [];
    for (const item of items) {
      if (await item.isVisible()) visible.push((await item.innerText()).trim());
    }
    return visible;
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();
    await this.logoutLink.click();
  }
}
