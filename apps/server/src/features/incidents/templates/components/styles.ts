export { C, s } from "@/templates/shared/styles";

export const INCIDENT_TYPE_COLORS: Record<
  string,
  { bg: string; text: string }
> = {
  SECURITY: { bg: "#E5F1FF", text: "#0073FF" },
  SAFETY: { bg: "#FFF3E0", text: "#F97316" },
  MEDICAL: { bg: "#FEE2E2", text: "#DC2626" },
};

export const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  OPEN: { bg: "#FEE2E2", text: "#DC2626" },
  DISPATCHED: { bg: "#FFF3E0", text: "#F97316" },
  ON_SCENE: { bg: "#E5F1FF", text: "#0073FF" },
  CLEARED: { bg: "#E8F5E8", text: "#2E7D33" },
  CLOSED: { bg: "#F9FAFB", text: "#50555c" },
};
