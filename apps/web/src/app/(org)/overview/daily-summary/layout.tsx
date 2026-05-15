import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const formatted = yesterday.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const title = `Daily Summary - ${formatted}`;
  return { title, openGraph: { title } };
}

export default function DailySummaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
