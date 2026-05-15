type PinWithRecurrence = {
  recurrenceId?: string | null;
};

export async function getSeriesInstanceCounts(
  prisma: any,
  pins: PinWithRecurrence[],
): Promise<Record<string, number>> {
  const recurrenceIds = new Set<string>();
  for (const pin of pins) {
    if (pin.recurrenceId) recurrenceIds.add(pin.recurrenceId);
  }

  if (recurrenceIds.size === 0) return {};

  const counts = await prisma.pin.groupBy({
    by: ["recurrenceId"],
    where: {
      recurrenceId: { in: Array.from(recurrenceIds) },
      deletedAt: null,
      status: { notIn: ["COMPLETE", "CANCELLED"] },
    },
    _count: { id: true },
  });

  const countMap: Record<string, number> = {};
  for (const c of counts) {
    if (c.recurrenceId) countMap[c.recurrenceId] = c._count.id;
  }
  return countMap;
}

export async function addSeriesInstanceCounts<T extends PinWithRecurrence>(
  prisma: any,
  pins: T[],
): Promise<(T & { seriesInstanceCount?: number })[]> {
  const countMap = await getSeriesInstanceCounts(prisma, pins);

  return pins.map((pin) => ({
    ...pin,
    seriesInstanceCount: pin.recurrenceId
      ? countMap[pin.recurrenceId] || 1
      : undefined,
  }));
}
