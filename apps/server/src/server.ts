import * as Sentry from "@sentry/node";
import app from "./app";
import { closeExternalEmailQueue } from "./features/external-emails";
import { closeNotificationQueue } from "./features/notifications/queue";
import "./instrument";
import { closeCronQueue, closeJobsQueue, setupJobSchedulers } from "./lib/jobs";
import { closeRedisConnection } from "./lib/redis";
import { log } from "./middleware/logger";

const port = process.env.PORT ?? 3000;
const server = app.listen(port, async () => {
  log.info({ port }, "Server starting");

  await setupJobSchedulers();
});

const gracefulShutdown = async (signal: string) => {
  log.info({ signal }, "Graceful shutdown starting");

  server.close(async () => {
    log.info("HTTP server closed");

    try {
      await closeCronQueue();
      await closeJobsQueue();
      await closeNotificationQueue();
      await closeExternalEmailQueue();
      await closeRedisConnection();

      log.info("All connections closed, exiting");
      process.exit(0);
    } catch (error) {
      log.error({ err: error }, "Error during shutdown");
      process.exit(1);
    }
  });

  setTimeout(() => {
    log.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 30000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  log.error({ err: reason }, "Unhandled rejection");
  Sentry.captureException(reason);
});

export default app;
