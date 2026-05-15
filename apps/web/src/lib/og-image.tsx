import Colors from "@/lib/colors";
import s, {
  ENTITY_COLORS,
  MAP_PIN_ICON_SRC,
  SHIELD_ICON_SRC,
  WRENCH_ICON_SRC,
  glowStyle,
  iconCircleStyle,
} from "@/lib/og-image-styles";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";

interface OgImageProps {
  title: string;
  departmentName?: string;
  departmentColor?: string;
  departmentIcon?: string;
  locationName?: string;
  entityType?: string;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "\u2026";
}

function buildGridLines(accentColor: string): ReactNode[] {
  const lines: ReactNode[] = [];
  const spacing = 72;
  const hCount = Math.ceil(630 / spacing);
  const vCount = Math.ceil(1200 / spacing);

  for (let i = 1; i <= hCount; i++) {
    const opacity = Math.max(0.02, 0.1 - i * 0.008);
    lines.push(
      <div
        key={`h${i}`}
        style={{
          position: "absolute",
          top: i * spacing,
          left: 0,
          width: 1200,
          height: 1,
          backgroundColor: `rgba(255,255,255,${opacity})`,
        }}
      />,
    );
  }

  for (let i = 1; i <= vCount; i++) {
    const opacity = Math.max(0.02, 0.1 - i * 0.005);
    lines.push(
      <div
        key={`v${i}`}
        style={{
          position: "absolute",
          left: i * spacing,
          top: 0,
          width: 1,
          height: 630,
          backgroundColor: `rgba(255,255,255,${opacity})`,
        }}
      />,
    );
  }

  for (let i = 0; i < 10; i++) {
    const opacity = Math.max(0.01, 0.05 - i * 0.004);
    lines.push(
      <div
        key={`d${i}`}
        style={{
          position: "absolute",
          top: 0,
          left: i * 160 - 300,
          width: 1,
          height: 1000,
          backgroundColor: `rgba(255,255,255,${opacity})`,
          transform: "rotate(32deg)",
          transformOrigin: "top left",
        }}
      />,
    );
  }

  lines.push(
    <div
      key="ng1"
      style={{
        position: "absolute",
        top: spacing - 4,
        left: spacing - 4,
        width: 8,
        height: 8,
        borderRadius: 9999,
        backgroundColor: accentColor,
        opacity: 0.35,
        display: "flex",
      }}
    />,
    <div
      key="ng2"
      style={{
        position: "absolute",
        top: spacing * 2 - 3,
        left: spacing * 3 - 3,
        width: 6,
        height: 6,
        borderRadius: 9999,
        backgroundColor: accentColor,
        opacity: 0.25,
        display: "flex",
      }}
    />,
    <div
      key="ng3"
      style={{
        position: "absolute",
        top: spacing * 4 - 3,
        left: spacing * 2 - 3,
        width: 6,
        height: 6,
        borderRadius: 9999,
        backgroundColor: accentColor,
        opacity: 0.15,
        display: "flex",
      }}
    />,
  );

  return lines;
}

export async function generateOgImage(
  props: OgImageProps,
): Promise<ImageResponse> {
  const {
    title,
    departmentName,
    departmentColor,
    departmentIcon,
    locationName,
    entityType,
  } = props;

  const accentColor =
    departmentColor || ENTITY_COLORS[entityType ?? ""] || Colors.blue.dark;

  let logoSrc = "";
  try {
    const logoPath = join(process.cwd(), "public", "pin-logo.png");
    const logoData = await readFile(logoPath);
    logoSrc = `data:image/png;base64,${logoData.toString("base64")}`;
  } catch {
    // logo unavailable
  }

  const metaLine = locationName ?? "";

  return new ImageResponse(
    <div style={s.container}>
      {buildGridLines(accentColor)}

      <div style={glowStyle(accentColor, "top")} />
      <div style={glowStyle(accentColor, "bottom")} />
      <div style={s.fadeOverlay} />

      <div style={s.content}>
        <div style={s.topRow}>
          <div style={iconCircleStyle(accentColor)}>
            {departmentIcon ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img
                src={departmentIcon}
                width={60}
                height={60}
                style={s.iconImage}
              />
            ) : entityType === "Equipment" ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img src={WRENCH_ICON_SRC} width={60} height={60} />
            ) : entityType === "Incident" ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img src={SHIELD_ICON_SRC} width={60} height={60} />
            ) : entityType === "Location" ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img src={MAP_PIN_ICON_SRC} width={60} height={60} />
            ) : logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img src={logoSrc} width={64} height={64} />
            ) : null}
          </div>

          {entityType && <span style={s.entityTypeLabel}>{entityType}</span>}
        </div>

        <div style={s.title}>{truncate(title, 55)}</div>

        {departmentName && <div style={s.subtitle}>{departmentName}</div>}

        <div style={s.spacer} />

        <div style={s.footer}>
          {metaLine ? <span style={s.metaText}>{metaLine}</span> : <span />}

          <div style={s.brandRow}>
            {logoSrc && (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- OG image uses satori
              <img src={logoSrc} width={60} height={60} />
            )}
            <span style={s.brandText}>Pin</span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  );
}
