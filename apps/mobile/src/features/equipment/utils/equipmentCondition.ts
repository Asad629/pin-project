import type { EquipmentCondition } from "@pin/contracts/equipment";
import type { ColorPalette } from "shared/colors";

export const getConditionColor = (
  condition: EquipmentCondition,
  colors: ColorPalette,
): { backgroundColor: string; textColor: string } => {
  switch (condition) {
    case "EXCELLENT":
      return {
        backgroundColor: colors.iconBg.green,
        textColor: colors.green.medium,
      };
    case "GOOD":
      return {
        backgroundColor: colors.iconBg.blue,
        textColor: colors.blue.medium,
      };
    case "POOR":
      return {
        backgroundColor: colors.iconBg.orange,
        textColor: colors.orange.medium,
      };
    case "OUT_OF_SERVICE":
      return {
        backgroundColor: colors.iconBg.red,
        textColor: colors.red.medium,
      };
    default:
      return {
        backgroundColor: colors.ui.separator,
        textColor: colors.ui.textSecondary,
      };
  }
};

export const getConditionLabel = (condition: EquipmentCondition): string => {
  switch (condition) {
    case "EXCELLENT":
      return "Excellent";
    case "GOOD":
      return "Good";
    case "POOR":
      return "Poor";
    case "OUT_OF_SERVICE":
      return "Out of Service";
    default:
      return condition;
  }
};
