import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { SeriesTab } from "@/components/series/series-tab";
import { headerButtonStyles } from "@/components/shared/header-button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function SeriesPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Recurring Pins
        </h1>
        <div className="ml-auto">
          <Link href="/pins/series/new" className={headerButtonStyles("blue")}>
            <Plus className="h-3.5 w-3.5" />
            New Recurring Pin
          </Link>
        </div>
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <SeriesTab />
        </div>
      </div>
    </PageShell>
  );
}
