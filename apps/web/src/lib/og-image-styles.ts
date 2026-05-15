import Colors from "@/lib/colors";
import type { CSSProperties } from "react";

export const WRENCH_ICON_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></svg>',
)}`;

export const SHIELD_ICON_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
)}`;

export const MAP_PIN_ICON_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
)}`;

export const ENTITY_COLORS: Record<string, string> = {
  Pin: Colors.blue.dark,
  Equipment: Colors.orange.medium,
  Incident: Colors.red.medium,
  Location: Colors.blue.medium,
  Group: Colors.yellow.medium,
  Overview: "#6366F1",
};

export function glowStyle(
  accentColor: string,
  position: "top" | "bottom",
): CSSProperties {
  if (position === "top") {
    return {
      position: "absolute",
      top: -300,
      left: -200,
      width: 900,
      height: 900,
      borderRadius: 9999,
      background: `radial-gradient(circle, ${accentColor}28 0%, ${accentColor}10 30%, transparent 60%)`,
      display: "flex",
    };
  }
  return {
    position: "absolute",
    bottom: -350,
    right: -250,
    width: 800,
    height: 800,
    borderRadius: 9999,
    background: `radial-gradient(circle, ${accentColor}12 0%, transparent 55%)`,
    display: "flex",
  };
}

export function iconCircleStyle(accentColor: string): CSSProperties {
  return {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 120,
    height: 120,
    borderRadius: 9999,
    backgroundColor: accentColor,
    flexShrink: 0,
  };
}

const s = {
  container: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
    fontFamily: "sans-serif",
    backgroundColor: Colors.black,
  },
  fadeOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 1200,
    height: 630,
    background:
      "linear-gradient(150deg, transparent 0%, rgba(0,0,0,0.3) 35%, rgba(0,0,0,0.75) 100%)",
    display: "flex",
  },
  content: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    flex: 1,
    padding: "64px 72px 64px",
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    gap: 24,
    marginBottom: 36,
  },
  iconImage: {
    filter: "brightness(0) invert(1)",
  },
  entityTypeLabel: {
    fontSize: 40,
    fontWeight: 600,
    color: Colors.white,
    letterSpacing: "0.02em",
    textTransform: "uppercase",
  },
  title: {
    fontSize: 64,
    fontWeight: 700,
    color: Colors.white,
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 48,
    color: Colors.white,
    fontWeight: 500,
    marginBottom: 12,
  },
  spacer: {
    flex: 1,
    display: "flex",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaText: {
    fontSize: 32,
    color: Colors.white,
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  brandText: {
    fontSize: 44,
    fontWeight: 700,
    color: Colors.white,
  },
} satisfies Record<string, CSSProperties>;

export default s;
