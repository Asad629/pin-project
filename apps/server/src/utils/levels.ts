interface TenantLevel {
  mappedinId: string;
  name: string;
}

export const getLevelName = (
  levelId: string,
  levels: TenantLevel[],
): string => {
  const level = levels.find((l) => l.mappedinId === levelId);
  return level?.name || "Unknown Level";
};

export const formatLocationWithLevel = (
  locationName: string | null | undefined,
  levelId: string | null | undefined,
  levels: TenantLevel[],
): string => {
  if (!locationName) return "Unspecified";
  if (!levelId) return locationName;
  const levelName = getLevelName(levelId, levels);
  return `${locationName}, ${levelName}`;
};
