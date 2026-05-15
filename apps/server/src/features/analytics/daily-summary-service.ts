import { CANCELLED } from "@/features/pins/constants/pinConstants";
import { getTenant } from "@/lib/tenantContext";
import { pinListInclude } from "@/utils/commonIncludes";
import { TZDate } from "@date-fns/tz";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { endOfDay, startOfDay, subDays } from "date-fns";

interface TeamActivityData {
  user: any;
  pinsCompleted: number;
  totalTimeLoggedMinutes: number;
  departmentId: string;
}

export interface DailySummaryPayload {
  summary: {
    pinsCompleted: number;
    pinsCreated: number;
    activeTeamMembers: number;
    totalTimeLoggedMinutes: number;
  };
  completedPins: any[];
  teamActivity: TeamActivityData[];
  createdPins: any[];
}

export interface TenantDailySummaryResult {
  tenantId: string;
  tenantName: string;
  pinsCompleted: number;
  pinsCreated: number;
  activeTeamMembers: number;
  processingTimeMs: number;
}

export async function computeDailySummary(): Promise<TenantDailySummaryResult> {
  const tenant = getTenant();
  const startTime = Date.now();

  const tz = tenant.timezone;
  const now = new TZDate(new Date(), tz);
  const yesterday = subDays(now, 1);
  const dayStart = startOfDay(yesterday);
  const dayEnd = endOfDay(yesterday);

  const [completedPins, createdPins] = await Promise.all([
    prisma.pin.findMany({
      where: {
        deletedAt: null,
        isPrivate: false,
        completion: {
          completedAt: { gte: dayStart, lte: dayEnd },
        },
      },
      include: pinListInclude,
    }),
    prisma.pin.findMany({
      where: {
        createdAt: { gte: dayStart, lte: dayEnd },
        deletedAt: null,
        isPrivate: false,
        status: { not: CANCELLED },
      },
      include: pinListInclude,
    }),
  ]);

  const activeUserIds = new Set<string>();
  let totalTimeLoggedMinutes = 0;
  const userTimeMap = new Map<string, TeamActivityData>();

  for (const pin of completedPins) {
    const completionTime = pin.completion?.totalTimeMinutes ?? 0;
    totalTimeLoggedMinutes += completionTime;

    const completedBy = pin.completion?.completedBy;
    if (completedBy) {
      activeUserIds.add(completedBy.id);
      const existing = userTimeMap.get(completedBy.id);
      if (existing) {
        existing.pinsCompleted += 1;
        existing.totalTimeLoggedMinutes += completionTime;
      } else {
        userTimeMap.set(completedBy.id, {
          user: completedBy,
          pinsCompleted: 1,
          totalTimeLoggedMinutes: completionTime,
          departmentId: pin.departmentId ?? "",
        });
      }
    }
  }

  const teamActivity: TeamActivityData[] = Array.from(
    userTimeMap.values(),
  ).sort((a, b) => b.pinsCompleted - a.pinsCompleted);

  const payload: DailySummaryPayload = {
    summary: {
      pinsCompleted: completedPins.length,
      pinsCreated: createdPins.length,
      activeTeamMembers: activeUserIds.size,
      totalTimeLoggedMinutes,
    },
    completedPins,
    teamActivity,
    createdPins,
  };

  const dateOnly = new Date(
    Date.UTC(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate(),
    ),
  );

  await prisma.dailySummary.create({
    data: {
      tenantId: tenant.id,
      date: dateOnly,
      data: payload as unknown as Prisma.InputJsonValue,
    },
  });

  return {
    tenantId: tenant.id,
    tenantName: tenant.name,
    pinsCompleted: completedPins.length,
    pinsCreated: createdPins.length,
    activeTeamMembers: activeUserIds.size,
    processingTimeMs: Date.now() - startTime,
  };
}
