import { IWorldOptions, World, setWorldConstructor } from "@cucumber/cucumber";
import { APIResponse, Browser, BrowserContext, Page } from "@playwright/test";
import { ApiClient } from "../api/ApiClient";
import { EmployeeService } from "../api/EmployeeService";
import { UserService } from "../api/UserService";
import { DashboardPage } from "../pages/DashboardPage";
import { LoginPage } from "../pages/LoginPage";
import { PimPage } from "../pages/PimPage";
import { EmployeeData } from "../utils/dataGenerator";

/**
 * Scenario-scoped state. Cucumber creates one World per scenario, so everything here is
 * isolated between scenarios and safe under parallel workers.
 */
export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;

  readonly api = new ApiClient();
  readonly employees = new EmployeeService(this.api);
  readonly users = new UserService(this.api);

  lastResponse?: APIResponse;
  lastResponseBody?: unknown;
  employee?: EmployeeData;
  employeeEmpNumber?: number;
  readonly createdEmpNumbers: number[] = [];

  private _loginPage?: LoginPage;
  private _dashboardPage?: DashboardPage;
  private _pimPage?: PimPage;

  constructor(options: IWorldOptions) {
    super(options);
  }

  requirePage(): Page {
    if (!this.page) throw new Error("No browser page in this scenario. Tag it @ui or @hybrid.");
    return this.page;
  }

  get loginPage(): LoginPage {
    return (this._loginPage ??= new LoginPage(this.requirePage()));
  }

  get dashboardPage(): DashboardPage {
    return (this._dashboardPage ??= new DashboardPage(this.requirePage()));
  }

  get pimPage(): PimPage {
    return (this._pimPage ??= new PimPage(this.requirePage()));
  }

  requireResponse(): APIResponse {
    if (!this.lastResponse) throw new Error("No API response recorded yet in this scenario");
    return this.lastResponse;
  }

  requireEmployee(): EmployeeData {
    if (!this.employee) throw new Error("No employee prepared in this scenario");
    return this.employee;
  }

  requireEmpNumber(): number {
    if (this.employeeEmpNumber === undefined) throw new Error("No empNumber recorded in this scenario");
    return this.employeeEmpNumber;
  }

  async recordResponse(response: APIResponse): Promise<APIResponse> {
    this.lastResponse = response;
    try {
      this.lastResponseBody = await response.json();
    } catch {
      this.lastResponseBody = await response.text();
    }
    await this.attach(
      JSON.stringify(
        {
          url: response.url(),
          status: response.status(),
          body: this.lastResponseBody,
        },
        null,
        2,
      ),
      "application/json",
    );
    return response;
  }

  /** Reads a value from the last JSON body with a dotted/indexed path, e.g. "data[0].firstName". */
  jsonPath<T = unknown>(path: string): T {
    const segments = path
      .replace(/\[(\d+)\]/g, ".$1")
      .split(".")
      .filter(Boolean);
    let current: unknown = this.lastResponseBody;
    for (const segment of segments) {
      if (current === null || current === undefined) return undefined as T;
      current = (current as Record<string, unknown>)[segment];
    }
    return current as T;
  }
}

setWorldConstructor(CustomWorld);
