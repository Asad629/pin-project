import { generateOgImage } from "@/lib/og-image";

export const runtime = "nodejs";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export default async function Image() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const formatted = yesterday.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return generateOgImage({
    title: `Daily Summary`,
    departmentName: formatted,
    entityType: "Overview",
  });
}
