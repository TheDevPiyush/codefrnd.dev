import express from "express";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./env";
import { logger } from "./lib/logger";
import { optionalAuth } from "./middleware/auth";
import { errorHandler, notFoundHandler } from "./middleware/error";
import { rateLimit } from "./middleware/rate-limit";
import { activityRouter, leaderboardRouter } from "./modules/activity/activity.routes";
import { adminRouter } from "./modules/admin/admin.routes";
import {
  billingAdminRouter,
  billingRouter,
  billingWebhookRouter,
} from "./modules/billing/billing.routes";
import { cohortsAdminRouter, cohortsRouter } from "./modules/billing/cohorts.routes";
import { contentRouter } from "./modules/content/content.routes";
import { formsAdminRouter, formsRouter } from "./modules/forms/forms.routes";
import { healthRouter } from "./modules/health/health.routes";
import { integrationsRouter } from "./modules/integrations/integrations.routes";
import { labRouter } from "./modules/lab/lab.routes";
import { learnRouter } from "./modules/learn/learn.routes";
import { meRouter } from "./modules/me/me.routes";
import { practiceRouter } from "./modules/practice/practice.routes";
import { projectsRouter } from "./modules/projects/projects.routes";
import { usernamesRouter } from "./modules/usernames/usernames.routes";

export function createApp() {
  const app = express();

  app.set("trust proxy", env.TRUST_PROXY);
  app.disable("x-powered-by");

  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === "/api/health" } }));
  app.use(helmet());
  // "*" allows any origin; the cors package would otherwise compare it as a literal origin.
  app.use(cors({ origin: env.CORS_ORIGINS.includes("*") ? "*" : env.CORS_ORIGINS }));
  // Before the JSON parser: Razorpay signs the raw body.
  app.use("/api/billing/webhook", billingWebhookRouter);
  // A whole course (every lesson's Markdown) arrives in one request.
  app.use("/api/content/courses/import", express.json({ limit: "10mb" }));
  app.use(express.json({ limit: "1mb" }));

  const api = express.Router();
  api.use("/health", healthRouter);
  api.use(optionalAuth);
  api.use(rateLimit("api", 600, 60));
  api.use("/me", meRouter);
  api.use("/usernames", usernamesRouter);
  api.use("/projects", projectsRouter);
  api.use("/activity", activityRouter);
  api.use("/leaderboard", leaderboardRouter);
  api.use("/lab", labRouter);
  api.use("/problems", practiceRouter);
  api.use("/courses", learnRouter);
  api.use("/content", contentRouter);
  api.use("/billing", billingRouter);
  api.use("/forms", formsRouter);
  api.use("/cohorts", cohortsRouter);
  api.use("/admin/integrations", integrationsRouter);
  api.use("/admin/billing", billingAdminRouter);
  api.use("/admin/forms", formsAdminRouter);
  api.use("/admin/cohorts", cohortsAdminRouter);
  api.use("/admin", adminRouter);
  app.use("/api", api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
