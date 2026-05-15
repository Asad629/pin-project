import { getRedisConnection } from "@/lib/redis";
import { sesv2 } from "@/lib/ses-client";
import { log } from "@/middleware/logger";
import { SendEmailCommand } from "@aws-sdk/client-sesv2";
import { Worker } from "bullmq";
import type { ExternalEmailJob } from "./queue";

const FROM_ADDRESS = "Pin <notifications@pin.works>";

let externalEmailWorker: Worker<ExternalEmailJob> | null = null;

export function startExternalEmailWorker(): void {
  externalEmailWorker = new Worker<ExternalEmailJob>(
    "external-emails",
    async (job) => {
      const { to, subject, html } = job.data;
      const plainText = html
        .replace(/<[^>]+>/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();

      await sesv2.send(
        new SendEmailCommand({
          FromEmailAddress: FROM_ADDRESS,
          Destination: { ToAddresses: [to] },
          Content: {
            Simple: {
              Subject: { Data: subject },
              Body: {
                Html: { Data: html },
                Text: { Data: plainText },
              },
            },
          },
        }),
      );

      log.info({ to, subject, jobId: job.id }, "External email sent");
    },
    {
      connection: getRedisConnection(),
      prefix: "{bullmq}",
      concurrency: 3,
    },
  );

  externalEmailWorker.on("failed", (job, err) => {
    log.error(
      { jobId: job?.id, to: job?.data.to, err },
      "External email job failed",
    );
  });
}

export async function stopExternalEmailWorker(): Promise<void> {
  if (externalEmailWorker) {
    await externalEmailWorker.close();
    externalEmailWorker = null;
  }
}
