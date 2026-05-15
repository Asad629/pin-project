import { getTenant } from "@/lib/tenantContext";
import {
  DailySummaryEmail,
  type DailySummaryEmailProps,
} from "@/templates/emails/index.js";
import { sendEmail } from "@/utils/sendEmail.js";
import { TZDate } from "@date-fns/tz";
import prisma from "@pin/database";
import { format, subDays } from "date-fns";
import jwt from "jsonwebtoken";
import { createElement } from "react";
import { v4 as uuidv4 } from "uuid";
import type { DailySummaryPayload } from "./daily-summary-service";

import { CONTACT_LIST_NAME, TOPIC_NAME } from "@/features/emails/constants";

function buildUnsubscribeUrl(email: string): string {
  const token = jwt.sign(
    { email, topic: TOPIC_NAME, contactList: CONTACT_LIST_NAME },
    process.env.JWT_TOKEN_SECRET as string,
    { expiresIn: "90d" },
  );
  const baseUrl = process.env.API_URL || "https://api.pin.works";
  return `${baseUrl}/api/v1/emails/unsubscribe?token=${encodeURIComponent(
    token,
  )}`;
}

function mapPinToEmailCard(pin: any) {
  return {
    title: pin.title ?? "Untitled",
    departmentName: pin.department?.name ?? "General",
    departmentColor: pin.department?.color ?? "#6B7280",
    locationName: pin.location?.name ?? undefined,
    completedByName: pin.completion?.completedBy
      ? `${pin.completion.completedBy.firstName} ${pin.completion.completedBy.lastName}`
      : undefined,
    isRecurring: !!pin.recurrenceId,
  };
}

function mapTeamMember(member: any) {
  return {
    name:
      `${member.user?.firstName ?? ""} ${member.user?.lastName ?? ""}`.trim() ||
      "Unknown",
    departmentName: member.user?.departments?.[0]?.name ?? "General",
    departmentColor: member.user?.departments?.[0]?.color ?? "#6B7280",
    pinsCompleted: member.pinsCompleted ?? 0,
    totalTimeLoggedMinutes: member.totalTimeLoggedMinutes ?? 0,
  };
}

export interface DailySummaryEmailResult {
  tenantId: string;
  tenantName: string;
  managersFound: number;
  emailsSent: number;
  emailsFailed: number;
  missingSummary: boolean;
}

export const sendDailySummaryEmails =
  async (): Promise<DailySummaryEmailResult> => {
    const tenant = getTenant();

    const managers = await prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        departments: { select: { id: true } },
      },
    });

    const managersWithEmail = managers.filter(
      (m: { email: string }) => m.email && m.email.includes("@"),
    );

    if (managersWithEmail.length === 0) {
      return {
        tenantId: tenant.id,
        tenantName: tenant.name,
        managersFound: 0,
        emailsSent: 0,
        emailsFailed: 0,
        missingSummary: false,
      };
    }

    const tz = tenant.timezone;
    const now = new TZDate(new Date(), tz);
    const yesterday = subDays(now, 1);
    const dateFormatted = format(yesterday, "EEEE, MMMM d, yyyy");

    const dateOnly = new Date(
      Date.UTC(
        yesterday.getFullYear(),
        yesterday.getMonth(),
        yesterday.getDate(),
      ),
    );

    const storedSummary = await prisma.dailySummary.findFirst({
      where: { date: dateOnly },
      orderBy: { createdAt: "desc" },
    });

    if (!storedSummary) {
      return {
        tenantId: tenant.id,
        tenantName: tenant.name,
        managersFound: managersWithEmail.length,
        emailsSent: 0,
        emailsFailed: 0,
        missingSummary: true,
      };
    }

    const fullPayload = storedSummary.data as unknown as DailySummaryPayload;

    const batchId = uuidv4();
    let emailsSent = 0;
    let emailsFailed = 0;

    const subject = `Pin - Daily Summary for ${dateFormatted}`;

    for (const manager of managersWithEmail) {
      const deptIds = new Set<string>(manager.departments.map((d) => d.id));

      const completedPins = fullPayload.completedPins.filter((p: any) =>
        deptIds.has(p.departmentId),
      );
      const createdPins = fullPayload.createdPins.filter((p: any) =>
        deptIds.has(p.departmentId),
      );
      const teamActivity = (fullPayload.teamActivity ?? []).filter((t) =>
        deptIds.has(t.departmentId),
      );

      const emailProps: DailySummaryEmailProps = {
        date: dateFormatted,
        orgName: tenant.name,
        webUrl: process.env.WEB_URL || "https://pin.works",
        summary: {
          pinsCompleted: completedPins.length,
          pinsCreated: createdPins.length,
          activeTeamMembers: new Set(teamActivity.map((t) => t.user?.id)).size,
          totalTimeLoggedMinutes: completedPins.reduce(
            (sum: number, p: any) =>
              sum + (p.completion?.totalTimeMinutes ?? 0),
            0,
          ),
        },
        completedPins: completedPins.map(mapPinToEmailCard),
        createdPins: createdPins.map(mapPinToEmailCard),
        teamActivity: teamActivity.map(mapTeamMember),
        unsubscribeUrl: buildUnsubscribeUrl(manager.email),
      };

      const emailResult = await sendEmail({
        to: manager.email,
        subject,
        templateName: "daily-summary",
        reactElement: createElement(DailySummaryEmail, emailProps),
        tenantId: tenant.id,
        batchId,
        recipientId: manager.id,
        listManagement: {
          contactListName: CONTACT_LIST_NAME,
          topicName: TOPIC_NAME,
        },
        unsubscribeUrl: emailProps.unsubscribeUrl,
      });

      if (emailResult.success) {
        emailsSent++;
      } else {
        emailsFailed++;
      }
    }

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      managersFound: managersWithEmail.length,
      emailsSent,
      emailsFailed,
      missingSummary: false,
    };
  };
