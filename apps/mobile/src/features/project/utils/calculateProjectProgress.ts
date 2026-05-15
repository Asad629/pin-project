export function calculateProjectProgress(
  totalCompletePins: number,
  totalPins: number,
): number {
  if (!totalPins) return 0;
  return Math.floor((totalCompletePins / totalPins) * 100);
}
