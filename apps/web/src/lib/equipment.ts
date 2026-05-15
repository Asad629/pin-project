import type { EquipmentCondition } from "@pin/contracts/equipment";

export function getConditionConfig(condition: EquipmentCondition) {
  switch (condition) {
    case "EXCELLENT":
      return {
        label: "Excellent",
        bgColor: "bg-green-500/10",
        textColor: "text-green-700 dark:text-green-300",
        borderColor: "border-green-500/30",
        iconColor: "text-green-500",
      };
    case "GOOD":
      return {
        label: "Good",
        bgColor: "bg-blue-500/10",
        textColor: "text-blue-700 dark:text-blue-300",
        borderColor: "border-blue-500/30",
        iconColor: "text-blue-500",
      };
    case "POOR":
      return {
        label: "Poor",
        bgColor: "bg-orange-500/10",
        textColor: "text-orange-700 dark:text-orange-300",
        borderColor: "border-orange-500/30",
        iconColor: "text-orange-500",
      };
    case "OUT_OF_SERVICE":
      return {
        label: "Out of Service",
        bgColor: "bg-red-500/10",
        textColor: "text-red-700 dark:text-red-300",
        borderColor: "border-red-500/30",
        iconColor: "text-red-500",
      };
    default:
      return {
        label: condition,
        bgColor: "bg-muted",
        textColor: "text-muted-foreground",
        borderColor: "border-border",
        iconColor: "text-muted-foreground",
      };
  }
}
