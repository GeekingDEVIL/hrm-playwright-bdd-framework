import { APIRequestContext, APIResponse, request } from "@playwright/test";
import { env, proxySettings, routes } from "../config/env";
import { logger } from "../utils/logger";

/**
 * Thin wrapper over Playwright's APIRequestContext for the OrangeHRM v2 API.
 * OrangeHRM authenticates API calls with the same session cookie as the browser, so the
 * client performs the real login (CSRF token + credentials); the request context keeps the cookies.
 */
export class ApiClient {
  private context?: APIRequestContext;
  private authenticated = false;

  async init(): Promise<void> {
    if (!this.context) {
      this.context = await request.newContext({
        baseURL: env.baseUrl,
        ignoreHTTPSErrors: true,
        proxy: proxySettings(),
        extraHTTPHeaders: { Accept: "application/json, text/html;q=0.9" },
      });
    }
  }

  get isAuthenticated(): boolean {
    return this.authenticated;
  }

  private ctx(): APIRequestContext {
    if (!this.context) throw new Error("ApiClient.init() must be called before use");
    return this.context;
  }

  static extractCsrfToken(html: string): string {
    const match = html.match(/:token="(?:&quot;|\\")?([A-Za-z0-9._-]+)(?:&quot;|\\")?"/);
    if (!match) throw new Error("CSRF token not found on the login page");
    return match[1];
  }

  async login(username: string, password: string): Promise<boolean> {
    await this.init();
    const page = await this.ctx().get(routes.login);
    if (page.status() !== 200) throw new Error(`Login page returned HTTP ${page.status()}`);
    const token = ApiClient.extractCsrfToken(await page.text());

    const validate = await this.ctx().post(routes.validate, {
      form: { _token: token, username, password },
      maxRedirects: 0,
    });
    const location = validate.headers()["location"] ?? "";
    this.authenticated = validate.status() === 302 && !location.includes("/auth/login");
    logger.info(`API login as ${username} -> ${this.authenticated ? "success" : "failed"}`, { location });
    return this.authenticated;
  }

  async loginAsAdmin(): Promise<void> {
    const ok = await this.login(env.admin.username, env.admin.password);
    if (!ok) throw new Error("API login as admin failed");
  }

  async get(path: string, params?: Record<string, string | number | boolean>): Promise<APIResponse> {
    await this.init();
    return this.ctx().get(path, { params });
  }

  async post(path: string, data: unknown): Promise<APIResponse> {
    await this.init();
    return this.ctx().post(path, { data });
  }

  async put(path: string, data: unknown): Promise<APIResponse> {
    await this.init();
    return this.ctx().put(path, { data });
  }

  async delete(path: string, data: unknown): Promise<APIResponse> {
    await this.init();
    return this.ctx().delete(path, { data });
  }

  async dispose(): Promise<void> {
    await this.context?.dispose();
    this.context = undefined;
    this.authenticated = false;
  }
}
