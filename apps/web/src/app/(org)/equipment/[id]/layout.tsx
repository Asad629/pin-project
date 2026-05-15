import { fetchOgData } from "@/lib/og-api";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await fetchOgData("equipment", id);
  if (!data) return {};
  return {
    title: data.title,
    openGraph: {
      title: data.title,
      description: data.description || undefined,
    },
  };
}

export default function EquipmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
