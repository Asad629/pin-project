export { C, s } from "@/templates/shared/styles";

export const PIN_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  TODO: { bg: "#F9FAFB", text: "#50555c" },
  IN_PROGRESS: { bg: "#E5F1FF", text: "#0073FF" },
  BLOCKED: { bg: "#FEE2E2", text: "#DC2626" },
  CANCELLED: { bg: "#F9FAFB", text: "#8E8E93" },
  COMPLETE: { bg: "#E8F5E8", text: "#2E7D33" },
};
