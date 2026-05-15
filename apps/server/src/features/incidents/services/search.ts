import type { RequestContext } from "@/middleware/withAuth";
import { incidentListInclude } from "@/utils/commonIncludes";
import { paginatedQuery } from "@/utils/pagination";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import type { IncidentFiltersParams } from "../types/incidentFilters";
import { buildIncidentWhereClause } from "./incidentFilterBuilder";

export async function listIncidents(
  ctx: RequestContext,
  filters: IncidentFiltersParams,
) {
  const whereClause = buildIncidentWhereClause(ctx, filters);

  return paginatedQuery(prisma.incident, {
    where: whereClause,
    include: incidentListInclude,
    orderBy: { createdAt: "desc" },
    take: filters.limit,
    skip: filters.offset,
  });
}

export async function mapIncidents(
  ctx: RequestContext,
  filters: IncidentFiltersParams,
) {
  const whereClause = buildIncidentWhereClause(ctx, filters);

  const incidents = await prisma.incident.findMany({
    where: whereClause,
    include: incidentListInclude,
    orderBy: { createdAt: "desc" },
  });

  return { data: incidents, meta: { totalCount: incidents.length } };
}

interface SearchFilters {
  createdAfter?: string;
  createdBefore?: string;
  limit: number;
  offset: number;
}

function buildSearchIncidentVisibility(
  ctx: Pick<RequestContext, "userId" | "hasIncidentAccess">,
): Prisma.IncidentWhereInput {
  if (ctx.hasIncidentAccess) return {};
  return {
    OR: [
      { followers: { some: { id: ctx.userId } } },
      { assigneeId: ctx.userId },
      { reportedById: ctx.userId },
    ],
  };
}

export async function searchIncidents(
  query: string,
  ctx: RequestContext,
  filters: SearchFilters,
) {
  const conditions: Prisma.IncidentWhereInput[] = [
    { deletedAt: null },
    buildSearchIncidentVisibility(ctx),
  ];

  if (filters.createdAfter || filters.createdBefore) {
    const createdAtFilter: Prisma.DateTimeFilter = {};
    if (filters.createdAfter)
      createdAtFilter.gte = new Date(filters.createdAfter);
    if (filters.createdBefore)
      createdAtFilter.lte = new Date(filters.createdBefore);
    conditions.push({ createdAt: createdAtFilter });
  }

  if (query.length > 0) {
    const textMatch = { contains: query, mode: "insensitive" as const };

    conditions.push({
      OR: [
        { title: textMatch },
        { description: textMatch },
        { caseId: textMatch },
        {
          location: { name: textMatch },
        },
        {
          reportedBy: {
            OR: [{ firstName: textMatch }, { lastName: textMatch }],
          },
        },
        {
          reports: {
            some: {
              createdBy: {
                OR: [{ firstName: textMatch }, { lastName: textMatch }],
              },
            },
          },
        },
        {
          reports: {
            some: {
              persons: {
                some: {
                  name: textMatch,
                },
              },
            },
          },
        },
        {
          reports: {
            some: {
              incidentDetails: textMatch,
            },
          },
        },
        {
          reports: {
            some: {
              officerName: textMatch,
            },
          },
        },
      ],
    });
  }

  const where = { AND: conditions };

  return paginatedQuery(prisma.incident, {
    where,
    include: incidentListInclude,
    orderBy: { createdAt: "desc" },
    take: filters.limit,
    skip: filters.offset,
  });
}
