import { sendIncidentNotification } from "@/features/notifications/service";
import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { userWithDepartments } from "@/utils/commonIncludes";
import { getFullName, getPerformerName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { NotificationType } from "@pin/database/generated/client";
import {
  IncidentLogAction,
  incidentLogService,
} from "../logs/IncidentLogService";
import { sendIncidentLogChatMessage } from "../logs/sendIncidentLogChatMessage";

const reportInclude = {
  createdBy: userWithDepartments,
  updatedBy: userWithDepartments,
  persons: true,
} as const;

export const listReports = async (incidentId: string) => {
  return prisma.incidentReport.findMany({
    where: { incidentId },
    include: reportInclude,
    orderBy: { reportNumber: "asc" },
  });
};

export const createReport = async (
  incidentId: string,
  data: Record<string, any>,
  createdById: string,
) => {
  const incident = await prisma.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
    select: { id: true },
  });

  if (!incident) {
    throw Boom.notFound("Incident not found");
  }

  const lastReport = await prisma.incidentReport.findFirst({
    where: { incidentId },
    orderBy: { reportNumber: "desc" },
    select: { reportNumber: true },
  });

  const reportNumber = (lastReport?.reportNumber ?? 0) + 1;

  const { persons, ...reportFields } = data;

  const report = await prisma.incidentReport.create({
    data: {
      tenantId: getTenantId(),
      incidentId,
      reportNumber,
      ...reportFields,
      createdById,
      persons:
        persons && persons.length > 0
          ? {
              create: persons.map((p: any) => ({
                ...p,
                tenantId: getTenantId(),
              })),
            }
          : undefined,
    },
    include: reportInclude,
  });

  await incidentLogService.logAction({
    incidentId,
    action: IncidentLogAction.REPORT_CREATED,
    performedById: createdById,
    isSystemAction: false,
    metadata: { reportNumber },
  });

  sendIncidentLogChatMessage({
    incidentId,
    action: IncidentLogAction.REPORT_CREATED,
    performerId: createdById,
    performerName: report.createdBy ? getFullName(report.createdBy) : "Unknown",
    isSystemAction: false,
    reportNumber,
  });

  sendIncidentNotification(NotificationType.INCIDENT_REPORT_ADDED, {
    incidentId,
    actionByUser: report.createdBy ?? undefined,
    excludeIds: [createdById],
  }).catch((error) => {
    log.error(
      { err: error },
      "Error sending incident report added notification",
    );
  });

  return report;
};

export const updateReportItem = async (
  incidentId: string,
  reportId: string,
  data: Record<string, any>,
  updatedById: string,
) => {
  const report = await prisma.incidentReport.findFirst({
    where: { id: reportId, incidentId },
  });

  if (!report) {
    throw Boom.notFound("Report not found");
  }

  const { persons, ...reportFields } = data;

  const updated = await prisma.$transaction(async (tx) => {
    if (persons !== undefined) {
      await tx.incidentReportPerson.deleteMany({
        where: { incidentReportId: reportId },
      });

      if (persons && persons.length > 0) {
        await tx.incidentReportPerson.createMany({
          data: persons.map((p: any) => ({
            ...p,
            tenantId: getTenantId(),
            incidentReportId: reportId,
          })),
        });
      }
    }

    return tx.incidentReport.update({
      where: { id: reportId },
      data: {
        ...reportFields,
        updatedById,
      },
      include: reportInclude,
    });
  });

  await incidentLogService.logAction({
    incidentId,
    action: IncidentLogAction.REPORT_UPDATED,
    performedById: updatedById,
    isSystemAction: false,
    metadata: { reportId, reportNumber: report.reportNumber },
  });

  sendIncidentLogChatMessage({
    incidentId,
    action: IncidentLogAction.REPORT_UPDATED,
    performerId: updatedById,
    performerName: updated.updatedBy
      ? getFullName(updated.updatedBy)
      : "Unknown",
    isSystemAction: false,
    reportNumber: report.reportNumber,
  });

  return updated;
};

export const deleteReport = async (
  incidentId: string,
  reportId: string,
  deletedById: string,
) => {
  const report = await prisma.incidentReport.findFirst({
    where: { id: reportId, incidentId },
  });

  if (!report) {
    throw Boom.notFound("Report not found");
  }

  await prisma.incidentReport.delete({
    where: { id: reportId },
  });

  await incidentLogService.logAction({
    incidentId,
    action: IncidentLogAction.REPORT_DELETED,
    performedById: deletedById,
    isSystemAction: false,
    metadata: { reportNumber: report.reportNumber },
  });

  const deleterName = await getPerformerName(deletedById);
  sendIncidentLogChatMessage({
    incidentId,
    action: IncidentLogAction.REPORT_DELETED,
    performerId: deletedById,
    performerName: deleterName,
    isSystemAction: false,
    reportNumber: report.reportNumber,
  });

  return true;
};
