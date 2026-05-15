"use client";

import { AnalyticsInventorySection } from "@/components/analytics/analytics-inventory-section";
import { useInventoryAnalytics } from "@/components/analytics/hooks/use-inventory-analytics";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { DepartmentFilterSection } from "@/components/shared/filters";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/lib/stores";
import { useState } from "react";

export default function InventoryAnalyticsPage() {
  const user = useAuthStore((state) => state.user);
  const accessibleDepartmentIds = user?.departments?.map((d) => d.id);
  const [departmentIds, setDepartmentIds] = useState<string[] | undefined>(
    () =>
      accessibleDepartmentIds?.length ? accessibleDepartmentIds : undefined,
  );

  const { data: departments = [] } = useDepartments();
  const deptFilterParam = departmentIds?.length ? departmentIds : undefined;

  const { data, isLoading } = useInventoryAnalytics({
    departmentIds: deptFilterParam,
  });

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Inventory Analytics
        </h1>
      </PageHeader>
      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-5">
          {departments.length > 1 && (
            <div className="relative z-10 rounded-xl border border-border/60 bg-surface/50 backdrop-blur-sm px-4 py-3">
              <DepartmentFilterSection
                departments={departments}
                selectedIds={departmentIds}
                onChange={setDepartmentIds}
                accessibleDepartmentIds={accessibleDepartmentIds}
              />
            </div>
          )}

          {isLoading || !data ? (
            <div className="flex items-center justify-center h-96">
              <Spinner className="h-8 w-8" />
            </div>
          ) : (
            <AnalyticsInventorySection data={data} />
          )}
        </div>
      </div>
    </PageShell>
  );
}
