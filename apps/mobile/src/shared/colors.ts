export interface ColorPalette {
  purple: {
    medium: string;
    light: string;
    border: string;
  };
  blue: {
    medium: string;
    light: string;
    lightest: string;
    midnight: string;
    background: string;
    dark: string;
  };
  green: {
    dark: string;
    medium: string;
    complete: string;
    light: string;
    lightest: string;
    online: string;
    markComplete: string;
    background: string;
    icon: string;
    primary: string;
  };
  red: {
    notification: string;
    medium: string;
    dark: string;
    light: string;
    lightest: string;
    background: string;
    border: string;
    primary: string;
  };
  yellow: {
    bright: string;
    medium: string;
    light: string;
  };
  orange: {
    medium: string;
    dark: string;
    light: string;
    lightest: string;
  };
  pink: {
    medium: string;
    light: string;
    lightest: string;
  };
  peach: string;
  gray: {
    disabled: string;
    darkest: string;
    darker: string;
    dark: string;
    medium: string;
    light: string;
    lightest: string;
    divider: string;
    dividerLight: string;
    background: string;
    placeholderText: string;
  };
  white: string;
  black: string;
  offWhite: string;
  ui: {
    background: string;
    card: string;
    separator: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    border: string;
  };
  iconBg: {
    blue: string;
    green: string;
    purple: string;
    orange: string;
    red: string;
    amber: string;
    gray: string;
  };
  statusBg: {
    active: string;
    paused: string;
    ended: string;
  };
}

export const LightColors: ColorPalette = {
  purple: {
    medium: "#8B5CF6",
    light: "#F3E8FF",
    border: "#E9D5FF",
  },
  blue: {
    medium: "#0073FF",
    light: "#E5F1FF",
    lightest: "#F0F7FF",
    midnight: "#3A3F58",
    background: "#EFF6FF",
    dark: "#2563EB",
  },
  green: {
    dark: "#2E7D33",
    medium: "#2E7D33",
    complete: "#4ad969",
    light: "#E8F5E8",
    lightest: "#F4FBF4",
    online: "#7DB700",
    markComplete: "#00A358",
    background: "#F0FDF4",
    icon: "#16A34A",
    primary: "#16A34A",
  },
  red: {
    notification: "#FF383C",
    medium: "#D21919",
    dark: "#B91C1C",
    light: "#FEE8E8",
    lightest: "#FFF3F3",
    background: "#FEF2F2",
    border: "#FECACA",
    primary: "#DC2626",
  },
  yellow: {
    bright: "#FFD700",
    medium: "#F59E0B",
    light: "#FFF9DB",
  },
  orange: {
    medium: "#F97316",
    dark: "#C2410C",
    light: "#FFF3E0",
    lightest: "#FFF7EB",
  },
  pink: {
    medium: "#EC4899",
    light: "#FCE7F3",
    lightest: "#FDF2F8",
  },
  peach: "#FFFBEB",
  gray: {
    disabled: "#8E8E93",
    darkest: "#1E1F21",
    darker: "#50555c",
    dark: "#5C5C5C",
    medium: "#8E8E93",
    light: "#dedede",
    lightest: "#F9FAFB",
    divider: "#EBEBF0",
    dividerLight: "#F3F4F6",
    background: "#F2F2F7",
    placeholderText: "#AEAEB2",
  },
  white: "#FFFFFF",
  black: "#000000",
  offWhite: "#FFFAF7",
  ui: {
    background: "#F2F2F7",
    card: "#FFFFFF",
    separator: "#D8DCE2",
    text: "#1E1F21",
    textSecondary: "#5C6370",
    textMuted: "#48505A",
    border: "#D0D5DD",
  },
  iconBg: {
    blue: "rgba(59, 130, 246, 0.14)",
    green: "rgba(34, 197, 94, 0.14)",
    purple: "rgba(168, 85, 247, 0.14)",
    orange: "rgba(249, 115, 22, 0.14)",
    red: "rgba(239, 68, 68, 0.14)",
    amber: "rgba(245, 158, 11, 0.14)",
    gray: "rgba(107, 114, 128, 0.18)",
  },
  statusBg: {
    active: "rgba(34, 197, 94, 0.18)",
    paused: "rgba(249, 115, 22, 0.18)",
    ended: "rgba(239, 68, 68, 0.18)",
  },
};

export const DarkColors: ColorPalette = {
  purple: {
    medium: "#A78BFA",
    light: "#2E1065",
    border: "#4C1D95",
  },
  blue: {
    medium: "#60A5FA",
    light: "#1a2a3d",
    lightest: "#162040",
    midnight: "#C7D2FE",
    background: "#1a2a3d",
    dark: "#3B82F6",
  },
  green: {
    dark: "#4ADE80",
    medium: "#4ADE80",
    complete: "#4ad969",
    light: "#14532D",
    lightest: "#052E16",
    online: "#84CC16",
    markComplete: "#22C55E",
    background: "#14532D",
    icon: "#22C55E",
    primary: "#22C55E",
  },
  red: {
    notification: "#FF383C",
    medium: "#EF4444",
    dark: "#F87171",
    light: "#450A0A",
    lightest: "#3B0A0A",
    background: "#450A0A",
    border: "#7F1D1D",
    primary: "#EF4444",
  },
  yellow: {
    bright: "#FACC15",
    medium: "#F59E0B",
    light: "#422006",
  },
  orange: {
    medium: "#FB923C",
    dark: "#FB923C",
    light: "#431407",
    lightest: "#3B1106",
  },
  pink: {
    medium: "#F472B6",
    light: "#500724",
    lightest: "#450620",
  },
  peach: "#422006",
  gray: {
    disabled: "#78788A",
    darkest: "#E5E5EA",
    darker: "#D1D1D6",
    dark: "#AEAEB2",
    medium: "#78788A",
    light: "#3A3A3C",
    lightest: "#1C1C1E",
    divider: "#38383A",
    dividerLight: "#2C2C2E",
    background: "#1C1C1E",
    placeholderText: "#636366",
  },
  white: "#1C1C1E",
  black: "#E5E5EA",
  offWhite: "#1C1C1E",
  ui: {
    background: "#1C1C1E",
    card: "#2C2C2E",
    separator: "#3A3A3C",
    text: "#E5E5EA",
    textSecondary: "#8E8E93",
    textMuted: "#AEAEB2",
    border: "#3A3A3C",
  },
  iconBg: {
    blue: "rgba(59, 130, 246, 0.20)",
    green: "rgba(34, 197, 94, 0.20)",
    purple: "rgba(168, 85, 247, 0.20)",
    orange: "rgba(249, 115, 22, 0.20)",
    red: "rgba(239, 68, 68, 0.20)",
    amber: "rgba(245, 158, 11, 0.20)",
    gray: "rgba(107, 114, 128, 0.25)",
  },
  statusBg: {
    active: "rgba(34, 197, 94, 0.25)",
    paused: "rgba(249, 115, 22, 0.25)",
    ended: "rgba(239, 68, 68, 0.25)",
  },
};

const Colors = LightColors;
export default Colors;
