import {
  After,
  AfterAll,
  AfterStep,
  Before,
  BeforeAll,
  ITestCaseHookParameter,
  Status,
  setDefaultTimeout,
} from "@cucumber/cucumber";
import { Browser, chromium, firefox, webkit } from "@playwright/test";
import { env, proxySettings } from "../config/env";
import { logger } from "../utils/logger";
import { CustomWorld } from "./world";

setDefaultTimeout(env.timeouts.step);

let browser: Browser | undefined;

const launchBrowser = async (): Promise<Browser> => {
  const engine = { chromium, firefox, webkit }[env.browser] ?? chromium;
  return engine.launch({
    headless: env.headless,
    slowMo: env.slowMo,
    executablePath: env.executablePath,
    proxy: proxySettings(),
    args: env.browser === "chromium" ? ["--disable-dev-shm-usage", "--no-sandbox"] : [],
  });
};

BeforeAll(async function () {
  browser = await launchBrowser();
  logger.info(`Launched ${env.browser} (headless=${env.headless}) against ${env.baseUrl}`);
});

AfterAll(async function () {
  await browser?.close();
});

Before({ tags: "@ui or @hybrid" }, async function (this: CustomWorld, { pickle }: ITestCaseHookParameter) {
  logger.info(`==> ${pickle.name}`);
  if (!browser) browser = await launchBrowser();
  this.browser = browser;
  this.context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
    recordVideo: process.env.RECORD_VIDEO === "true" ? { dir: "reports/videos" } : undefined,
  });
  this.context.setDefaultTimeout(env.timeouts.action);
  this.context.setDefaultNavigationTimeout(env.timeouts.navigation);
  await this.context.tracing.start({ screenshots: true, snapshots: true, sources: false });
  this.page = await this.context.newPage();
});

Before(
  { tags: "not (@ui or @hybrid)" },
  async function (this: CustomWorld, { pickle }: ITestCaseHookParameter) {
    logger.info(`==> ${pickle.name}`);
  },
);

AfterStep({ tags: "@ui or @hybrid" }, async function (this: CustomWorld, { result }) {
  if (result?.status === Status.FAILED && this.page) {
    const png = await this.page.screenshot({ fullPage: true });
    await this.attach(png, "image/png");
    await this.attach(`URL at failure: ${this.page.url()}`, "text/plain");
  }
});

After(async function (this: CustomWorld, { pickle, result }: ITestCaseHookParameter) {
  const status = result?.status ?? "UNKNOWN";
  logger.info(`<== ${pickle.name}: ${status}`);

  // Clean up employees created by this scenario (configurable)
  if (env.apiCleanup && this.createdEmpNumbers.length > 0) {
    try {
      if (!this.api.isAuthenticated) await this.api.loginAsAdmin();
      await this.employees.delete(this.createdEmpNumbers);
      logger.info(`Cleaned up employees ${this.createdEmpNumbers.join(", ")}`);
    } catch (error) {
      logger.warn(`Test data cleanup failed: ${(error as Error).message}`);
    }
  }

  if (this.context) {
    const tracePath = `reports/traces/${pickle.name.replace(/[^a-z0-9]+/gi, "_")}-${Date.now()}.zip`;
    if (status === Status.FAILED) {
      await this.context.tracing.stop({ path: tracePath });
      await this.attach(`Playwright trace saved to ${tracePath}`, "text/plain");
    } else {
      await this.context.tracing.stop();
    }
    await this.context.close();
  }
  await this.api.dispose();
});
