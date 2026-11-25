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
import { contentRouter } from "./modules/content/content.routes";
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
  app.use(cors({ origin: env.CORS_ORIGINS }));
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
  api.use("/admin/integrations", integrationsRouter);
  api.use("/admin", adminRouter);
  app.use("/api", api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
