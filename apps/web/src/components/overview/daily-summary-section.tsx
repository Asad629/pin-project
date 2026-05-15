"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { PinCard } from "@/components/shared/cards/pin-card";
import { DepartmentFilterSection } from "@/components/shared/filters";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDurationFromMinutes } from "@/lib/analytics-utils";
import { useAuthStore } from "@/lib/stores";
import { formatDate, getFullName } from "@/lib/utils";
import { CheckCircle2, FilePlus2, Timer, Users } from "lucide-react";
import { useState } from "react";
import { useDailySummary } from "./hooks/use-daily-summary";
import { MetricCard } from "./overview-tab";

export function DailySummarySection() {
  const user = useAuthStore((state) => state.user);
  const accessibleDepartmentIds = user?.departments?.map((d) => d.id);

  const [departmentIds, setDepartmentIds] = useState<string[] | undefined>(
    accessibleDepartmentIds,
  );
  const { data: departments = [] } = useDepartments();
  const { data, isLoading } = useDailySummary(departmentIds);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card
              key={i}
              className="border border-border shadow-none bg-surface"
            >
              <CardHeader className="pb-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground/70">
        <p className="text-sm font-medium">
          No summary available for yesterday
        </p>
      </div>
    );
  }

  const { summary, completedPins, createdPins, teamActivity } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Yesterday&apos;s Summary
          </h2>
          <p className="text-sm text-muted-foreground">
            {formatDate(data.date)}
          </p>
        </div>
        <DepartmentFilterSection
          departments={departments}
          selectedIds={departmentIds}
          onChange={setDepartmentIds}
          accessibleDepartmentIds={accessibleDepartmentIds}
        />
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Pins Completed"
          count={summary.pinsCompleted}
          icon={
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
          }
          iconBg="bg-green-500/10"
          onClick={() => {}}
        />
        <MetricCard
          title="Pins Created"
          count={summary.pinsCreated}
          icon={
            <FilePlus2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          }
          iconBg="bg-blue-500/10"
          onClick={() => {}}
        />
        <MetricCard
          title="Active Team Members"
          count={summary.activeTeamMembers}
          icon={<Users className="h-5 w-5 text-muted-foreground" />}
          iconBg="bg-muted"
          onClick={() => {}}
        />
        <MetricCard
          title="Time Logged"
          count={summary.totalTimeLoggedMinutes}
          displayValue={formatDurationFromMinutes(
            summary.totalTimeLoggedMinutes,
          )}
          icon={
            <Timer className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          }
          iconBg="bg-orange-500/10"
          onClick={() => {}}
        />
      </div>

      {/* Two-column: Completed Pins & Created Pins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completed Pins */}
        <Card className="border border-border shadow-none bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Completed Pins
              {completedPins.length > 0 && (
                <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {completedPins.length}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {completedPins.length === 0 ? (
              <p className="text-sm text-muted-foreground/70 text-center py-4">
                No pins completed yesterday
              </p>
            ) : (
              <div className="space-y-2">
                {completedPins.map((pin) => (
                  <PinCard
                    key={pin.id}
                    pin={pin}
                    compact
                    completedByName={
                      pin.completion?.completedBy
                        ? getFullName(pin.completion.completedBy)
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Created Pins */}
        <Card className="border border-border shadow-none bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FilePlus2 className="h-5 w-5 text-blue-500" />
              Created Pins
              {createdPins.length > 0 && (
                <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {createdPins.length}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {createdPins.length === 0 ? (
              <p className="text-sm text-muted-foreground/70 text-center py-4">
                No pins created yesterday
              </p>
            ) : (
              <div className="space-y-2">
                {createdPins.map((pin) => (
                  <PinCard key={pin.id} pin={pin} compact />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Team Activity */}
      {teamActivity.length > 0 && (
        <Card className="border border-border shadow-none bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-muted-foreground" />
              Team Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {teamActivity.map((entry) => (
                <div
                  key={entry.user.id}
                  className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0"
                >
                  <UserAvatar user={entry.user} size={28} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {getFullName(entry.user)}
                    </p>
                    {entry.user.departments?.[0] && (
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {entry.user.departments[0].name}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-green-500/10 text-xs font-medium text-green-700 dark:text-green-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {entry.pinsCompleted}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-500/10 text-xs font-medium text-orange-700 dark:text-orange-300">
                      <Timer className="h-3 w-3" />
                      {formatDurationFromMinutes(entry.totalTimeLoggedMinutes)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
