import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export default async function Image() {
  let logoSrc = "";
  try {
    const logoPath = join(process.cwd(), "public", "pin-logo.png");
    const logoData = await readFile(logoPath);
    logoSrc = `data:image/png;base64,${logoData.toString("base64")}`;
  } catch {
    // logo unavailable
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#000000",
      }}
    >
      {logoSrc && <img src={logoSrc} width={240} height={240} alt="" />}
    </div>,
    { width: 1200, height: 630 },
  );
}
