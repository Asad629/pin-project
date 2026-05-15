import { externalRequestEmail } from "@/templates/emails/index.js";
import { enqueueExternalEmail } from "./queue";

export interface ExternalReporterEmailDetail {
  label: string;
  value: string;
}

interface ExternalReporterEmailInput {
  to: string;
  subject: string;
  heading: string;
  message: string;
  details: ExternalReporterEmailDetail[];
  jobName?: string;
}

export async function enqueueExternalReporterEmail({
  to,
  subject,
  heading,
  message,
  details,
  jobName = "external-reporter-email",
}: ExternalReporterEmailInput): Promise<string> {
  const html = externalRequestEmail({
    heading,
    details,
    message,
  });

  return enqueueExternalEmail(jobName, {
    to,
    subject,
    html,
  });
}

export function formatExternalReporterTimestamp(date = new Date()): string {
  return (
    date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }) +
    " at " +
    date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
  );
}
