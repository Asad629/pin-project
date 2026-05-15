import type { RequestContext } from "@/middleware/withAuth";
import type { Prisma } from "@pin/database/generated/client";
import type { IncidentFiltersParams } from "../types/incidentFilters";

export function buildIncidentWhereClause(
  ctx: Pick<RequestContext, "userId" | "hasIncidentAccess" | "permissions">,
  filters: IncidentFiltersParams,
): Prisma.IncidentWhereInput {
  const conditions: Prisma.IncidentWhereInput[] = [
    { deletedAt: null },
    buildIncidentVisibility(ctx),
    buildIncidentCompletion(filters),
  ];

  if (filters.status) {
    conditions.push({ status: filters.status as any });
  }

  if (filters.incidentType) {
    conditions.push({ incidentType: filters.incidentType as any });
  }

  if (filters.incidentSubcategory) {
    conditions.push({ incidentSubcategory: filters.incidentSubcategory });
  }

  if (filters.levelId) {
    conditions.push({ levelId: filters.levelId });
  }

  if (filters.createdAfter || filters.createdBefore) {
    const createdAtFilter: Prisma.DateTimeFilter = {};
    if (filters.createdAfter)
      createdAtFilter.gte = new Date(filters.createdAfter);
    if (filters.createdBefore)
      createdAtFilter.lte = new Date(filters.createdBefore);
    conditions.push({ createdAt: createdAtFilter });
  }

  if (filters.reportedById) {
    conditions.push({ reportedById: filters.reportedById });
  }

  return { AND: conditions };
}

function buildIncidentCompletion(
  filters: IncidentFiltersParams,
): Prisma.IncidentWhereInput {
  if (filters.status) return {};
  return { status: { not: "CLOSED" as any } };
}

export function buildIncidentVisibility(
  ctx: Pick<RequestContext, "userId" | "hasIncidentAccess" | "permissions">,
): Prisma.IncidentWhereInput {
  const hasCloseAccess = ctx.permissions.includes("incidents.close");
  if (hasCloseAccess || ctx.hasIncidentAccess) {
    return {};
  }
  return {
    OR: [
      { followers: { some: { id: ctx.userId } } },
      { assigneeId: ctx.userId },
      { reportedById: ctx.userId },
    ],
  };
}
