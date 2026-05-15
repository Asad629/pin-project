import { fetchOgData } from "@/lib/og-api";
import { generateOgImage } from "@/lib/og-image";

export const runtime = "nodejs";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await fetchOgData("equipment", id);
  return generateOgImage({
    title: data?.title ?? "Equipment",
    ...data,
    entityType: "Equipment",
  });
}
