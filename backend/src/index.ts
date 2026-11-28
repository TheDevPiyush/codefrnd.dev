import { createApp } from "./app";
import { env } from "./env";
import { logger } from "./lib/logger";
import { prisma } from "./lib/prisma";
import { startEmailWorker } from "./lib/email";
import { redis } from "./lib/redis";
import { startBillingJobs } from "./modules/billing/billing.service";
import { closeLab, startRunResultsConsumer } from "./modules/lab/lab.service";

const runResultsConsumer = startRunResultsConsumer();
const billingJobs = startBillingJobs();
const emailWorker = startEmailWorker();
const server = createApp().listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`);
  server.close(() => {
    void Promise.allSettled([runResultsConsumer.close(), billingJobs.close(), emailWorker.close()])
      .then(() => Promise.allSettled([closeLab(), prisma.$disconnect(), redis.quit()]))
      .finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    shutdown(signal);
  });
}
