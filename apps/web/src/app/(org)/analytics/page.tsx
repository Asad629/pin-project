"use client";

import { AnalyticsTab } from "@/components/analytics/analytics-tab";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";

export default function AnalyticsPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Pin Analytics
        </h1>
      </PageHeader>
      <div className="flex-1 overflow-auto">
        <div className="p-4">
          <AnalyticsTab />
        </div>
      </div>
    </PageShell>
  );
}
