import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { OverviewTab } from "@/components/overview/overview-tab";

export default function OverviewPage() {
  return (
    <PageShell>
      <PageHeader />

      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-8 pb-12 max-w-6xl mx-auto w-full">
          <OverviewTab />
        </div>
      </div>
    </PageShell>
  );
}
