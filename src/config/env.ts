import dotenv from "dotenv";

dotenv.config();

const bool = (value: string | undefined, fallback: boolean): boolean =>
  value === undefined || value === "" ? fallback : value.toLowerCase() === "true";

const num = (value: string | undefined, fallback: number): number =>
  value === undefined || value === "" ? fallback : Number(value);

export type BrowserName = "chromium" | "firefox" | "webkit";

/** Single source of truth for runtime configuration (env vars > .env > defaults). */
export const env = {
  baseUrl: (process.env.BASE_URL ?? "https://opensource-demo.orangehrmlive.com").replace(/\/$/, ""),
  admin: {
    username: process.env.ADMIN_USERNAME ?? "Admin",
    password: process.env.ADMIN_PASSWORD ?? "admin123",
  },
  browser: (process.env.BROWSER ?? "chromium") as BrowserName,
  headless: bool(process.env.HEADLESS, true),
  slowMo: num(process.env.SLOW_MO, 0),
  executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined,
  timeouts: {
    action: num(process.env.ACTION_TIMEOUT_MS, 20_000),
    navigation: num(process.env.NAVIGATION_TIMEOUT_MS, 60_000),
    expect: num(process.env.EXPECT_TIMEOUT_MS, 20_000),
    step: num(process.env.STEP_TIMEOUT_MS, 90_000),
  },
  apiCleanup: bool(process.env.API_CLEANUP, true),
  /** Corporate / CI egress proxy, honoured by both the browser and the API client. */
  proxy: process.env.HTTPS_PROXY || process.env.HTTP_PROXY || undefined,
  proxyBypass: process.env.NO_PROXY || undefined,
} as const;

export const proxySettings = () => (env.proxy ? { server: env.proxy, bypass: env.proxyBypass } : undefined);

export const routes = {
  login: "/web/index.php/auth/login",
  validate: "/web/index.php/auth/validate",
  dashboard: "/web/index.php/dashboard/index",
  pimEmployeeList: "/web/index.php/pim/viewEmployeeList",
  api: {
    employees: "/web/index.php/api/v2/pim/employees",
    employee: (empNumber: number) => `/web/index.php/api/v2/pim/employees/${empNumber}`,
    personalDetails: (empNumber: number) =>
      `/web/index.php/api/v2/pim/employees/${empNumber}/personal-details`,
    users: "/web/index.php/api/v2/admin/users",
    user: (id: number) => `/web/index.php/api/v2/admin/users/${id}`,
  },
} as const;
