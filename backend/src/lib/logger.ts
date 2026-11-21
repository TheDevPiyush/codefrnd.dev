import { pino } from "pino";
import { env, isProd } from "../env";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: ["req.headers.cookie", "req.headers.authorization", 'res.headers["set-cookie"]'],
  ...(isProd ? {} : { transport: { target: "pino-pretty", options: { singleLine: true } } }),
});
