import * as Sentry from "@sentry/node";
import {
  closeExternalEmailQueue,
  startExternalEmailWorker,
  stopExternalEmailWorker,
} from "./features/external-emails";
import {
  closeNotificationQueue,
  startNotificationWorker,
  stopNotificationWorker,
} from "./features/notifications/queue";
import "./instrument";
import {
  closeCronQueue,
  closeJobsQueue,
  setupJobSchedulers,
  startCronWorker,
  startJobsWorker,
  stopCronWorker,
  stopJobsWorker,
} from "./lib/jobs";
import { closeRedisConnection } from "./lib/redis";
import { log } from "./middleware/logger";

async function main() {
  log.info("Worker process starting");

  await setupJobSchedulers();
  startCronWorker();
  startJobsWorker();
  startNotificationWorker();
  startExternalEmailWorker();

  log.info("All workers started");
}

const gracefulShutdown = async (signal: string) => {
  log.info({ signal }, "Worker graceful shutdown starting");

  try {
    await stopCronWorker();
    await stopJobsWorker();
    await stopNotificationWorker();
    await stopExternalEmailWorker();
    await closeCronQueue();
    await closeJobsQueue();
    await closeNotificationQueue();
    await closeExternalEmailQueue();
    await closeRedisConnection();

    log.info("All worker connections closed, exiting");
    process.exit(0);
  } catch (error) {
    log.error({ err: error }, "Error during worker shutdown");
    process.exit(1);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  log.error({ err: reason }, "Unhandled rejection in worker");
  Sentry.captureException(reason);
});

main().catch((err) => {
  log.error({ err }, "Worker process failed to start");
  process.exit(1);
});
