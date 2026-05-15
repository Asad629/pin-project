import type { TenantLevel } from "@pin/contracts/entities";

export const getLevelName = (
  levelId: string,
  levels: TenantLevel[],
): string => {
  return levels.find((l) => l.mappedinId === levelId)?.name || "Unknown Level";
};

export const getLevelNames = (
  levelIds: string[],
  levels: TenantLevel[],
): string[] => {
  return levelIds
    .map((id) => levels.find((l) => l.mappedinId === id))
    .filter((level): level is TenantLevel => !!level)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((level) => level.name);
};

export const getLevelShortName = (
  levelId: string,
  levels: TenantLevel[],
): string | undefined => {
  return levels.find((l) => l.mappedinId === levelId)?.shortName ?? undefined;
};

export const formatLocationWithLevel = (
  locationName: string | undefined,
  levelId: string | undefined,
  levels: TenantLevel[],
): string => {
  if (!levelId) return locationName || "Unspecified";
  const levelName = getLevelName(levelId, levels);
  return `${locationName || "Unspecified"}, ${levelName}`;
};
