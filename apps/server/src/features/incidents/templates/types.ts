import type { incidentDetailInclude } from "@/utils/commonIncludes";
import type { Prisma } from "@pin/database/generated/client";

export type IncidentWithDetails = Prisma.IncidentGetPayload<{
  include: typeof incidentDetailInclude;
}>;

export type IncidentReportWithRelations =
  IncidentWithDetails["reports"][number];

export type IncidentReportPersonData =
  IncidentReportWithRelations["persons"][number];

export type IncidentLogEntry = {
  id: string;
  createdAt: Date;
  action: string;
  isSystemAction: boolean;
  performedBy: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
  oldStatus?: string | null;
  newStatus?: string | null;
  metadata?: unknown;
};

export interface IncidentPdfData {
  tenant: {
    name: string;
    logoUrl: string | null;
  };
  incident: IncidentWithDetails;
  logs: IncidentLogEntry[];
  generatedAt: Date;
}
