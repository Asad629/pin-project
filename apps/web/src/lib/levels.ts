import { useAuthStore } from "./stores/auth-store";

export const getLevelName = (levelId: string): string => {
  const tenant = useAuthStore.getState().tenant;
  const level = tenant?.levels?.find((l) => l.mappedinId === levelId);
  return level?.name || levelId;
};

export const getLevelShortName = (levelId: string): string | undefined => {
  const tenant = useAuthStore.getState().tenant;
  const level = tenant?.levels?.find((l) => l.mappedinId === levelId);
  return level?.shortName ?? undefined;
};
