"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/lib/stores";
import {
  CheckCircle2,
  ChevronRight,
  FilePlus2,
  Timer,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useDailySummary } from "./hooks/use-daily-summary";

function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

const stats = [
  {
    key: "pinsCompleted",
    label: "Completed",
    icon: CheckCircle2,
    color: "text-green-600 dark:text-green-400",
  },
  {
    key: "pinsCreated",
    label: "Created",
    icon: FilePlus2,
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    key: "activeTeamMembers",
    label: "Active Members",
    icon: Users,
    color: "text-muted-foreground",
  },
  {
    key: "totalTimeLoggedMinutes",
    label: "Time Logged",
    icon: Timer,
    color: "text-orange-600 dark:text-orange-400",
  },
] as const;

export function DailySummaryBanner() {
  const user = useAuthStore((state) => state.user);
  const accessibleDepartmentIds = user?.departments?.map((d) => d.id);
  const { data, isLoading } = useDailySummary(accessibleDepartmentIds);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="space-y-1">
                <Skeleton className="h-5 w-10" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { summary } = data;

  return (
    <Link
      href="/overview/daily-summary"
      className="group block rounded-2xl border border-border/70 bg-surface p-5 transition-colors hover:bg-surface-alt/40"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
            Daily Summary
          </p>
          <p className="mt-1 text-base font-semibold tracking-tight text-foreground">
            Yesterday&apos;s activity
          </p>
        </div>
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground/70 transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400">
          View full summary
          <ChevronRight className="h-3 w-3" />
        </span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ key, label, icon: Icon, color }) => {
          const raw = summary[key];
          const display =
            key === "totalTimeLoggedMinutes" ? formatMinutes(raw) : raw;
          return (
            <div
              key={key}
              className="flex items-center gap-2.5 rounded-xl bg-surface-alt px-3 py-3"
            >
              <div className="rounded-xl bg-purple-500/10 p-1.5">
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div>
                <p className="text-lg font-semibold text-heading leading-tight">
                  {display}
                </p>
                <p className="text-xs text-muted-foreground/70">{label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Link>
  );
}
