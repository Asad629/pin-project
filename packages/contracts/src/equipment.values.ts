export const equipmentConditionValues = [
  "EXCELLENT",
  "GOOD",
  "POOR",
  "OUT_OF_SERVICE",
] as const;

export const equipmentLogActionValues = [
  "CREATED",
  "EDITED",
  "DELETED",
  "CONDITION_CHANGED",
] as const;

export type EquipmentConditionValue = (typeof equipmentConditionValues)[number];
export type EquipmentLogActionValue = (typeof equipmentLogActionValues)[number];
