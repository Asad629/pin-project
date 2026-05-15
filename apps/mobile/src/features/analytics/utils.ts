export const formatDurationFromHours = (hours: number): string => {
  const totalMinutes = Math.round(hours * 60);
  if (totalMinutes < 60) return `${totalMinutes}m`;
  if (totalMinutes < 1440) {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(totalMinutes / 1440);
  const remainingH = Math.floor((totalMinutes % 1440) / 60);
  return remainingH > 0 ? `${d}d ${remainingH}h` : `${d}d`;
};

/**
 * Formats trend change for display, with appropriate units for different metric types
 */
export const formatTrendChange = (
  trendChange: number,
  absoluteChange: number | undefined,
  title: string,
): string => {
  if (trendChange === 0) return "No change";

  const showAbsolute =
    absoluteChange !== undefined &&
    (title === "URGENT" ||
      title === "OVERDUE" ||
      title === "AVG RESOLUTION" ||
      title === "AVG WORK DURATION" ||
      title === "MISSED");

  if (showAbsolute) {
    if (title.includes("AVG")) {
      const sign = absoluteChange > 0 ? "+" : absoluteChange < 0 ? "-" : "";
      return `${sign}${formatDurationFromHours(Math.abs(absoluteChange))}`;
    } else {
      const sign = absoluteChange > 0 ? "+" : absoluteChange < 0 ? "-" : "";
      const absValue = Math.abs(absoluteChange);
      return `${sign}${absValue}`;
    }
  }

  if (title === "ON-TIME RATE") {
    return `${Math.abs(trendChange)}%`;
  }

  return `${Math.abs(trendChange)}%`;
};

/**
 * Gets the appropriate trend arrow based on change value
 */
export const getTrendArrow = (trendChange: number): string => {
  if (trendChange === 0) return "→";
  return trendChange > 0 ? "↑" : "↓";
};

/**
 * Determines if a metric has inverse trend logic (where increase is bad)
 */
export const isInverseTrend = (title: string): boolean => {
  return (
    title === "AVG RESOLUTION" ||
    title === "AVG WORK DURATION" ||
    title === "OVERDUE" ||
    title === "URGENT" ||
    title === "MISSED"
  );
};

/**
 * Gets the appropriate color for a trend based on its direction and type
 */
export const getTrendColor = (
  trendChange: number,
  title: string,
  colors: any,
): string => {
  if (trendChange === 0) return colors.gray.medium;

  const isPositive = trendChange > 0;
  const inverse = isInverseTrend(title);

  if (inverse) {
    return isPositive ? colors.red.medium : colors.green.medium;
  } else {
    return isPositive ? colors.green.medium : colors.red.medium;
  }
};
