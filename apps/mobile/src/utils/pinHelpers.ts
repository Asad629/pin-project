import type {
  Pin,
  PinListItem,
  PinRecurrenceData,
} from "@pin/contracts/entities";

export function isRecurringPin(pin: Pin | PinListItem): boolean {
  return !!pin.recurrenceId;
}

export function getRecurrenceData(
  pin: Pin | PinListItem,
): PinRecurrenceData | null {
  return pin.recurrence || null;
}

export function isRecurringPaused(pin: Pin | PinListItem): boolean {
  const recurrenceData = getRecurrenceData(pin);
  return !!recurrenceData?.pausedAt;
}

export function getPinRecurrenceState(pin: Pin | PinListItem) {
  const recurrenceData = getRecurrenceData(pin);
  const isRecurring = isRecurringPin(pin);
  const isPaused = !!recurrenceData?.pausedAt;

  return {
    isRecurring,
    isPaused,
    recurrenceData,
  };
}
