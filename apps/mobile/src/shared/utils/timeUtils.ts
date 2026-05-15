export interface TimeInput {
  hours: number;
  minutes: number;
}

export const timeToMinutes = (hours: number, minutes: number): number => {
  return hours * 60 + minutes;
};

export const formatTimeSpent = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  }

  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainingMinutes = minutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (remainingMinutes > 0)
    parts.push(
      `${remainingMinutes} ${remainingMinutes === 1 ? "minute" : "minutes"}`,
    );

  return parts.join(" ");
};

export const formatTimeCompact = (totalMinutes: number): string => {
  if (totalMinutes < 60) return `${totalMinutes}m`;
  if (totalMinutes < 1440) {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  const days = Math.floor(totalMinutes / 1440);
  const remainingH = Math.floor((totalMinutes % 1440) / 60);
  return remainingH > 0 ? `${days}d ${remainingH}h` : `${days}d`;
};

export const getTotalMinutes = (
  hours: number,
  minutes: number,
): number | null => {
  const total = timeToMinutes(hours, minutes);
  return total === 0 ? null : total;
};
