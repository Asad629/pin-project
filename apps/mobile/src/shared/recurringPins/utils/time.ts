export const getNextQuarterHour = (): string => {
  const now = new Date();
  const minutes = now.getMinutes();
  const hours = now.getHours();

  const nextQuarterMinutes = Math.ceil((minutes + 1) / 15) * 15;

  if (nextQuarterMinutes === 60) {
    const nextHour = (hours + 1) % 24;
    return `${String(nextHour).padStart(2, "0")}:00`;
  }

  return `${String(hours).padStart(2, "0")}:${String(nextQuarterMinutes).padStart(2, "0")}`;
};

export const calculateHourlyPinsPerDay = (
  startTime: string,
  endTime: string,
): number => {
  const [startHour] = startTime.split(":").map(Number);
  const [endHour] = endTime.split(":").map(Number);

  if (startHour === endHour) {
    return 1;
  }

  const isOvernight = endHour < startHour;
  if (isOvernight) {
    return 24 - startHour + endHour + 1;
  }

  return endHour - startHour + 1;
};
