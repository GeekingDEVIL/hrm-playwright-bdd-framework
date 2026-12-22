import { expect as baseExpect } from "@playwright/test";
import { env } from "../config/env";

/** Playwright's standalone `expect` defaults to 5 s; use the framework-wide assertion timeout instead. */
export const expect = baseExpect.configure({ timeout: env.timeouts.expect });
