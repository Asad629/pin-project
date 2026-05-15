"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useSeriesDetails } from "@/components/series/hooks/use-series-details";
import { SeriesManagementSheet } from "@/components/series/series-management-sheet";
import { SeriesScheduleSummary } from "@/components/series/series-schedule-summary";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { UserAvatarsStack } from "@/components/shared/avatars/user-avatars-stack";
import { PinCard } from "@/components/shared/cards/pin-card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { LoadingBar } from "@/components/ui/loading-bar";
import { Spinner } from "@/components/ui/spinner";
import { formatRecurrenceSummary } from "@/lib/recurring-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import { getFullName } from "@/lib/utils";
import type { PinRecurrenceData } from "@pin/contracts/entities";
import dayjs from "dayjs";
import {
  AlertCircle,
  FileText,
  Info,
  Layers,
  MapPin,
  MoreVertical,
  Square,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";

interface SeriesDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function SeriesDetailPage({ params }: SeriesDetailPageProps) {
  const { id } = use(params);
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";

  const { series, isLoading, isFetching } = useSeriesDetails(id);
  const [sheetOpen, setSheetOpen] = useState(false);

  if (isLoading) {
    return (
      <PageShell>
        <PageHeader />
        <div className="flex items-center justify-center flex-1">
          <Spinner className="h-8 w-8" />
        </div>
      </PageShell>
    );
  }

  if (!series) {
    return (
      <PageShell>
        <PageHeader />
        <div className="flex flex-col items-center justify-center flex-1 text-muted-foreground/70">
          <AlertCircle className="h-10 w-10 text-muted-foreground/70 mb-3" />
          <p className="text-base font-semibold text-foreground">
            Series not found
          </p>
          <Button variant="outline" size="sm" className="mt-4" asChild>
            <Link href="/pins/series">Back to Series</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const isSeriesPaused = !!series.pausedAt;
  const isSeriesEnded = !!series.endDateTime;
  const isSeriesInactive = !series.active;
  const recurrenceForSummary = series as unknown as PinRecurrenceData;

  const scheduleSummary = formatRecurrenceSummary(
    recurrenceForSummary,
    true,
    true,
    tenantTimezone,
  );

  const assigneeName = series.assignee ? getFullName(series.assignee) : null;
  const departmentName = series.department?.name || null;
  const creatorName = series.createdBy ? getFullName(series.createdBy) : null;
  const followerCount = series.followers?.length || 0;
  const occurrenceCount =
    series.occurrenceCount ?? series.instanceCounts?.total ?? 0;

  return (
    <PageShell>
      <PageHeader>
        <LoadingBar show={isFetching && !isLoading} />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/pins/series">Series</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-50 truncate">
                {series.title || "Untitled"}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSheetOpen(true)}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </PageHeader>

      <div className="overflow-y-auto flex-1">
        <div className="p-5 max-w-2xl mx-auto space-y-5 pb-24">
          <div className="flex items-start gap-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 px-3.5 py-3">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-[17px]">
              To edit details like assignee, location, or followers, open a pin
              instance and choose to apply changes to the entire series.
            </p>
          </div>

          <SeriesScheduleSummary
            title={series.title || "Untitled"}
            description={series.description}
            scheduleSummary={scheduleSummary}
            nextOccurrence={series.nextOccurrence}
            endDateTime={series.endDateTime}
            isEnded={isSeriesEnded}
            isPaused={isSeriesPaused}
            isInactive={isSeriesInactive}
            occurrenceCount={occurrenceCount}
            instanceCounts={series.instanceCounts}
          />

          {series.latestInstance && (
            <div>
              <p className="text-xs text-muted-foreground/70 tracking-wide mb-2">
                LATEST INSTANCE
              </p>
              <div className="rounded-lg bg-card">
                <PinCard pin={series.latestInstance} compact />
              </div>
            </div>
          )}

          {/* Details Card */}
          <div>
            <p className="text-xs text-muted-foreground/70 tracking-wide mb-2">
              DETAILS
            </p>
            <div className="rounded-xl bg-surface px-4">
              <div className="py-4">
                <p className="text-sm text-muted-foreground/70 mb-2">Status</p>
                <div className="flex items-center flex-wrap gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[13px] font-semibold ${
                      isSeriesEnded
                        ? "bg-red-500/10 text-red-600 dark:text-red-400"
                        : isSeriesPaused
                          ? "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                          : "bg-green-500/10 text-green-600 dark:text-green-400"
                    }`}
                  >
                    {isSeriesEnded
                      ? "Ended"
                      : isSeriesPaused
                        ? "Paused"
                        : "Active"}
                  </span>
                  {series.urgent && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[13px] font-semibold bg-red-500/10 text-red-600 dark:text-red-400">
                      <AlertCircle className="h-3 w-3" />
                      High Priority
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-border" />

              <div className="py-4">
                <p className="text-sm text-muted-foreground/70 mb-2">
                  Assigned to
                </p>
                <div className="flex items-center gap-3.5">
                  {(series.assignee || series.department) &&
                    (series.assignee ? (
                      <UserAvatar user={series.assignee} size={32} />
                    ) : series.department ? (
                      <DepartmentIcon
                        department={series.department}
                        containerSize={32}
                        size={16}
                      />
                    ) : null)}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {assigneeName || departmentName || "Unassigned"}
                    </p>
                    {assigneeName && departmentName && (
                      <p className="text-xs text-muted-foreground/70 mt-0.5">
                        {departmentName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-border" />

              <div className="py-4">
                <p className="text-sm text-muted-foreground/70 mb-2">
                  Created by
                </p>
                <div className="flex items-center gap-2">
                  {series.createdBy && (
                    <UserAvatar user={series.createdBy} size={28} />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {creatorName || "Unknown"}
                    </p>
                    {series.createdAt && (
                      <p className="text-xs text-muted-foreground/70 mt-0.5">
                        {dayjs(series.createdAt).format(
                          "MMM D, YYYY [at] h:mm A",
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-border" />

              <div className="py-4">
                <p className="text-sm text-muted-foreground/70 mb-2">
                  Location
                </p>
                <div className="flex items-center gap-2">
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${series.location ? "text-muted-foreground" : "text-muted-foreground/70"}`}
                  />
                  <span
                    className={`text-sm font-medium ${series.location ? "text-foreground" : "text-muted-foreground/70"}`}
                  >
                    {series.location?.name || "No location"}
                  </span>
                </div>
              </div>

              {series.equipment && (
                <>
                  <div className="border-t border-border" />
                  <div className="py-4">
                    <p className="text-sm text-muted-foreground/70 mb-2">
                      Equipment
                    </p>
                    <Link
                      href={`/equipment/${series.equipment.id}`}
                      className="flex items-center gap-2 hover:underline"
                    >
                      <Wrench className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="text-sm font-medium text-foreground">
                        {series.equipment.name}
                      </span>
                    </Link>
                  </div>
                </>
              )}

              <div className="border-t border-border" />

              <div className="py-4">
                <p className="text-sm text-muted-foreground/70 mb-2">
                  Followers
                </p>
                {followerCount > 0 ? (
                  <UserAvatarsStack
                    users={series.followers!.map((f) => f.user)}
                    maxVisible={5}
                  />
                ) : (
                  <span className="text-sm font-medium text-muted-foreground/70">
                    No followers
                  </span>
                )}
              </div>

              {series.pinGroup && (
                <>
                  <div className="border-t border-border" />
                  <div className="py-4">
                    <p className="text-sm text-muted-foreground/70 mb-2">
                      Group
                    </p>
                    <div className="flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span className="text-sm font-medium text-foreground">
                        {series.pinGroup.title}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {series.checklistItems && series.checklistItems.length > 0 && (
                <>
                  <div className="border-t border-border" />
                  <div className="py-4">
                    <p className="text-sm text-muted-foreground/70 mb-2">
                      Checklist
                    </p>
                    <div className="space-y-1.5 mt-1">
                      {series.checklistItems.map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <Square className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
                          <span className="text-sm text-foreground leading-5">
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {series.formFields && series.formFields.length > 0 && (
                <>
                  <div className="border-t border-border" />
                  <div className="py-4">
                    <p className="text-sm text-muted-foreground/70 mb-2">
                      Form Fields
                    </p>
                    <div className="space-y-1.5 mt-1">
                      {series.formFields.map((field, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <FileText className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
                          <span className="text-sm text-foreground leading-5">
                            {field.name}
                            {field.required && (
                              <span className="text-red-500"> (Required)</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <SeriesManagementSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        series={series}
      />
    </PageShell>
  );
}
