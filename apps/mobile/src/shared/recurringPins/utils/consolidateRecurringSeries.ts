import type { PinWithSeriesCount } from "@pin/contracts/entities";

export type RecurringPinListItem =
  | { type: "pin"; pin: PinWithSeriesCount }
  | {
      type: "recurringSeries";
      seriesId: string;
      instanceCount: number;
      representativePin: PinWithSeriesCount;
      pins: PinWithSeriesCount[];
    };

const isRecurringPin = (pin: PinWithSeriesCount): boolean => !!pin.recurrenceId;

const getRecurringSeriesId = (pin: PinWithSeriesCount): string | null => {
  return pin.recurrenceId ?? pin.recurrence?.id ?? null;
};

const getCreatedAtMs = (pin: PinWithSeriesCount): number => {
  const ms = new Date(pin.createdAt).getTime();
  return Number.isFinite(ms) ? ms : 0;
};

const pickSeriesRepresentative = (
  pins: PinWithSeriesCount[],
): PinWithSeriesCount => {
  if (!pins.length) {
    throw new Error("pickSeriesRepresentative called with empty pins array");
  }

  const activeCandidates = pins.filter(
    (pin) => pin.status !== "CANCELLED" && !pin.completion,
  );
  const candidates = activeCandidates.length > 0 ? activeCandidates : pins;

  return candidates.reduce((best, current) => {
    return getCreatedAtMs(current) < getCreatedAtMs(best) ? current : best;
  }, candidates[0]);
};

export const consolidateRecurringSeries = (
  pins: PinWithSeriesCount[],
): RecurringPinListItem[] => {
  if (!pins.length) return [];

  const bySeries = new Map<string, PinWithSeriesCount[]>();
  for (const pin of pins) {
    if (!isRecurringPin(pin)) continue;

    const seriesId = getRecurringSeriesId(pin);
    if (!seriesId) continue;

    const existing = bySeries.get(seriesId);
    if (existing) existing.push(pin);
    else bySeries.set(seriesId, [pin]);
  }

  const seenSeries = new Set<string>();
  const result: RecurringPinListItem[] = [];

  for (const pin of pins) {
    const seriesId = isRecurringPin(pin) ? getRecurringSeriesId(pin) : null;
    const group = seriesId ? bySeries.get(seriesId) : undefined;
    const hasMultipleInstances =
      (group && group.length > 1) ||
      (pin.seriesInstanceCount && pin.seriesInstanceCount > 1);

    if (seriesId && group && hasMultipleInstances) {
      if (seenSeries.has(seriesId)) continue;
      seenSeries.add(seriesId);

      const representativePin = pickSeriesRepresentative(group);
      const instanceCount =
        representativePin.seriesInstanceCount || group.length;

      result.push({
        type: "recurringSeries",
        seriesId,
        instanceCount,
        representativePin,
        pins: group,
      });
      continue;
    }

    result.push({ type: "pin", pin });
  }

  result.sort((a, b) => {
    const aPin = a.type === "pin" ? a.pin : a.representativePin;
    const bPin = b.type === "pin" ? b.pin : b.representativePin;
    return getCreatedAtMs(bPin) - getCreatedAtMs(aPin);
  });

  return result;
};
