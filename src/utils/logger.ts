/* Minimal structured logger; swap for pino/winston if the project grows. */
type Level = "debug" | "info" | "warn" | "error";

const order: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = order[(process.env.LOG_LEVEL as Level) ?? "info"] ?? order.info;

const write = (level: Level, message: string, meta?: unknown): void => {
  if (order[level] < threshold) return;
  const time = new Date().toISOString();
  const extra = meta === undefined ? "" : ` ${typeof meta === "string" ? meta : JSON.stringify(meta)}`;
  // eslint-disable-next-line no-console
  console.log(`${time} [${level.toUpperCase().padEnd(5)}] ${message}${extra}`);
};

export const logger = {
  debug: (m: string, meta?: unknown) => write("debug", m, meta),
  info: (m: string, meta?: unknown) => write("info", m, meta),
  warn: (m: string, meta?: unknown) => write("warn", m, meta),
  error: (m: string, meta?: unknown) => write("error", m, meta),
};
