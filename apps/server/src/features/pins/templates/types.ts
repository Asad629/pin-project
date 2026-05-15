import type { Prisma } from "@pin/database/generated/client";

type PinDetailInclude = {
  assignee: { include: { departments: true } };
  reportedBy: { include: { departments: true } };
  department: true;
  followers: {
    include: { departments: true };
  };
  equipment: {
    include: {
      equipmentType: true;
      location: true;
      departments: true;
      manufacturer: true;
    };
  };
  inventory: {
    include: { category: true; supplier: true; location: true };
  };
  completion: {
    include: {
      completedBy: {
        include: { departments: true };
      };
      media: true;
    };
  };
  location: true;
  media: true;
  checklistItems: {
    include: {
      modifier: {
        include: { departments: true };
      };
    };
  };
  formFields: {
    include: {
      value: true;
      modifier: {
        include: { departments: true };
      };
    };
  };
  recurrence: true;
  pinGroup: { select: { id: true; title: true } };
  convertedToIncident: { select: { id: true; caseId: true; status: true } };
};

export type PinWithDetails = Prisma.PinGetPayload<{
  include: PinDetailInclude;
}>;

export type PinLogEntry = {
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

export interface PinPdfData {
  tenant: {
    name: string;
    logoUrl: string | null;
  };
  pin: PinWithDetails;
  logs: PinLogEntry[];
  generatedAt: Date;
}
