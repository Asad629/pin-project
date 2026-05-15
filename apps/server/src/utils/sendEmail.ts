import { sesv2 } from "@/lib/ses-client";
import { log } from "@/middleware/logger";
import { SendEmailCommand } from "@aws-sdk/client-sesv2";
import prisma from "@pin/database";
import { render } from "@react-email/components";
import type { ReactElement } from "react";

interface ListManagementOptions {
  contactListName: string;
  topicName: string;
}

interface BaseEmailOptions {
  to: string;
  subject: string;
  templateName: string;
  tenantId: string;
  batchId?: string;
  recipientId?: string;
  listManagement?: ListManagementOptions;
  unsubscribeUrl?: string;
}

interface ReactEmailOptions extends BaseEmailOptions {
  reactElement: ReactElement;
  html?: never;
  text?: never;
}

interface RawEmailOptions extends BaseEmailOptions {
  html: string;
  text: string;
  reactElement?: never;
}

type SendEmailOptions = ReactEmailOptions | RawEmailOptions;

interface SendEmailResult {
  success: boolean;
  skipped?: boolean;
  error?: string;
}

async function send(
  to: string,
  subject: string,
  html: string,
  text: string,
  listManagement?: ListManagementOptions,
  unsubscribeUrl?: string,
): Promise<void> {
  const headers: Record<string, string> = {};

  if (unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }

  const command = new SendEmailCommand({
    FromEmailAddress: process.env.FROM_EMAIL,
    Destination: { ToAddresses: [to] },
    Content: {
      Simple: {
        Subject: { Data: subject, Charset: "UTF-8" },
        Body: {
          Html: { Data: html, Charset: "UTF-8" },
          Text: { Data: text, Charset: "UTF-8" },
        },
        Headers: Object.entries(headers).map(([Name, Value]) => ({
          Name,
          Value,
        })),
      },
    },
    ...(listManagement && {
      ListManagementOptions: {
        ContactListName: listManagement.contactListName,
        TopicName: listManagement.topicName,
      },
    }),
  });

  await sesv2.send(command);
}

export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendEmailResult> {
  const {
    to,
    subject,
    templateName,
    tenantId,
    batchId,
    recipientId,
    listManagement,
    unsubscribeUrl,
  } = options;

  try {
    let html: string;
    let text: string;

    if (options.reactElement) {
      html = await render(options.reactElement);
      text = await render(options.reactElement, { plainText: true });
    } else {
      html = options.html;
      text = options.text;
    }

    await send(to, subject, html, text, listManagement, unsubscribeUrl);

    await prisma.emailLog.create({
      data: {
        tenantId,
        batchId,
        recipientId,
        recipient: to,
        templateName,
        subject,
      },
    });

    return { success: true };
  } catch (err: any) {
    const errorMessage = err?.message ?? "Unknown error";

    if (
      listManagement &&
      (errorMessage.includes("OPT_OUT") ||
        errorMessage.includes("opted out") ||
        errorMessage.includes("suppressed"))
    ) {
      log.info({ to }, "Email skipped: opted out via SES contact list");
      return { success: true, skipped: true };
    }

    log.error({ to, error: errorMessage }, "Failed to send email");

    try {
      await prisma.emailLog.create({
        data: {
          tenantId,
          batchId,
          recipientId,
          recipient: to,
          templateName,
          subject,
          error: errorMessage.slice(0, 1000),
        },
      });
    } catch (logErr) {
      log.error({ err: logErr }, "Failed to log email error");
    }

    if (!listManagement) {
      throw err;
    }

    return { success: false, error: errorMessage };
  }
}
