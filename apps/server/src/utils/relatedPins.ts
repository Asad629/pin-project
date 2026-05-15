import {
  buildVisibility,
  type FilterContext,
} from "@/features/pins/services/pinFilterBuilder";
import { addSeriesInstanceCounts } from "@/features/pins/services/seriesCount";
import { relatedPinsInclude } from "@/utils/commonIncludes";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";

type PinWithRelations = Prisma.PinGetPayload<{
  include: typeof relatedPinsInclude;
}>;

interface RelatedPinsOptions {
  where: Prisma.PinWhereInput;
  ctx?: FilterContext;
  limit?: number;
  offset?: number;
}

interface RelatedPinsResult {
  data: (PinWithRelations & { seriesInstanceCount?: number })[];
  meta: { totalCount: number };
}

export async function getRelatedPins({
  where,
  ctx,
  limit = 20,
  offset = 0,
}: RelatedPinsOptions): Promise<RelatedPinsResult> {
  const visibleWhere: Prisma.PinWhereInput = ctx
    ? { AND: [where, buildVisibility(ctx)] }
    : where;

  const [pins, totalCount] = await Promise.all([
    prisma.pin.findMany({
      where: visibleWhere,
      include: relatedPinsInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.pin.count({ where: visibleWhere }),
  ]);

  const pinsWithSeriesCount = await addSeriesInstanceCounts(prisma, pins);

  return { data: pinsWithSeriesCount, meta: { totalCount } };
}
