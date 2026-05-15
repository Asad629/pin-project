import type { ColorPalette } from "shared/colors";

export const getAlertConfig = (colors: ColorPalette) => ({
  info: {
    bg: colors.blue.lightest,
    border: colors.blue.medium + "20",
    icon: "info",
    iconColor: colors.blue.medium,
    titleColor: colors.blue.dark,
  },
  warning: {
    bg: "#FFF8F0",
    border: colors.orange.medium + "20",
    icon: "alert-triangle",
    iconColor: colors.orange.medium,
    titleColor: colors.orange.dark,
  },
  critical: {
    bg: colors.red.lightest,
    border: colors.red.medium + "20",
    icon: "alert-circle",
    iconColor: colors.red.medium,
    titleColor: colors.red.dark,
  },
});
