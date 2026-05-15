"use client";

import { useIncidents } from "@/components/incidents/hooks/use-incidents";
import {
  useNotificationMutations,
  useNotificationsInfinite,
  useNotificationUnreadCount,
} from "@/components/notifications/hooks/use-notifications";
import { NotificationItem } from "@/components/notifications/notification-item";
import { PinCard } from "@/components/shared/cards/pin-card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useHasIncidentAccess, useScope } from "@/hooks/use-auth-access";
import { formatTrendChange, getTrendColor } from "@/lib/analytics-utils";
import { isPinOverdue } from "@/lib/due-date-utils";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { TrendData } from "@pin/contracts/analytics";
import type { Pin } from "@pin/contracts/entities";
import type { PinOwnershipFilter } from "@pin/contracts/pins";
import {
  ArrowUpRight,
  Bell,
  CheckCheck,
  ChevronRight,
  Clock,
  Eye,
  Minus,
  MoreHorizontal,
  Shield,
  TrendingDown,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { DailySummaryBanner } from "./daily-summary-banner";
import { useOverviewPins } from "./hooks/use-overview-pins";
import { OutOfServiceEquipment } from "./out-of-service-equipment";
import { YourProjects } from "./your-projects";

const MAX_DUE_SOON_ITEMS = 7;
const MAX_NOTIFICATION_ITEMS = 6;

interface MetricCardProps {
  title: string;
  count: number;
  displayValue?: string;
  icon: React.ReactNode;
  iconBg: string;
  onClick: () => void;
  trend?: TrendData;
  trendMetric?: string;
}

function getTrendArrow(change: number) {
  if (change > 0) return <TrendingUp className="h-3 w-3" />;
  if (change < 0) return <TrendingDown className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}

function OverviewSection({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-surface",
        className,
      )}
    >
      {children}
    </section>
  );
}

function OverviewSectionHeader({
  icon,
  title,
  subtitle,
  badge,
  action,
  accentClassName,
  showDivider = true,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  accentClassName?: string;
  showDivider?: boolean;
}) {
  return (
    <div
      className={cn(
        "shrink-0 px-6 py-5",
        showDivider && "border-b border-border/60",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "shrink-0 rounded-xl bg-surface-alt p-2.5",
            accentClassName,
          )}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            {badge}
          </div>
          <p className="mt-1 text-xs text-muted-foreground/75">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

function OverviewSectionFooter({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="shrink-0 border-t border-border/60 px-4 py-3">
      <Link
        href={href}
        className="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        {children}
        <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

export function MetricCard({
  title,
  count,
  displayValue,
  icon,
  iconBg,
  onClick,
  trend,
  trendMetric,
}: MetricCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col gap-4 rounded-2xl border border-border/70 bg-surface p-5 text-left transition-all duration-200 hover:border-border hover:bg-surface-alt/50"
    >
      <div className="flex items-center justify-between">
        <div
          className={`${iconBg} rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-[1.02]`}
        >
          {icon}
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground/55 transition-colors group-hover:text-foreground" />
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
          {title}
        </p>
        <div className="mt-2 text-3xl font-semibold tracking-tight text-heading">
          {displayValue ?? count}
        </div>
        {trend && (
          <div
            className={cn(
              "mt-2 flex items-center gap-1 text-xs font-medium",
              getTrendColor(trend.change, trendMetric || ""),
            )}
          >
            {getTrendArrow(trend.change)}
            <span>
              {formatTrendChange(
                trend.change,
                trend.absoluteChange,
                trendMetric,
              )}{" "}
              {trend.period}
            </span>
          </div>
        )}
      </div>
    </button>
  );
}

const METRIC_GRID_COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

function getMetricGridCols(count: number) {
  return METRIC_GRID_COLS[count] ?? "lg:grid-cols-4";
}

function MetricsSkeleton({ count }: { count: number }) {
  return (
    <div className={`grid gap-3 grid-cols-2 ${getMetricGridCols(count)}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="space-y-4 rounded-2xl border border-border/70 bg-surface p-5"
        >
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionSkeleton({ lines }: { lines: number }) {
  return (
    <div className="space-y-4 rounded-2xl border border-border/70 bg-surface p-6">
      <div className="space-y-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="space-y-3 pt-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-2">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function OverviewTab() {
  const router = useRouter();
  const hasIncidentAccess = useHasIncidentAccess();
  const scope = useScope();
  const showTeamPins = scope !== "OWN";
  const user = useAuthStore((state) => state.user);
  const showDepartmentDueSoonPins =
    scope !== "OWN" && !!user?.role.notifyDepartmentPins;
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";
  const { pins, counts, isLoading } = useOverviewPins();
  const { data: incidentsData } = useIncidents({ limit: 0, offset: 0 });
  const notificationsQuery = useNotificationsInfinite(true);
  const { data: unreadData } = useNotificationUnreadCount();
  const { markAllAsRead } = useNotificationMutations();
  const notifications =
    notificationsQuery.data?.pages.flatMap((p) => p.data) ?? [];
  const unreadCount = unreadData?.data?.unreadCount ?? 0;
  const activityLoading = notificationsQuery.isLoading;

  const incidentCount = incidentsData?.meta?.totalCount ?? 0;
  const showIncidents = hasIncidentAccess || incidentCount > 0;

  const handleCardClick = (ownership: PinOwnershipFilter) => {
    router.push(`/pins?ownership=${ownership}`);
  };

  const dueSoonPins = useMemo(() => {
    if (!pins) return [];
    return pins
      .filter((pin: Pin) => {
        const isDueSoonCandidate =
          !pin.completion && pin.status !== "CANCELLED" && !!pin.dueDateTime;
        if (!isDueSoonCandidate) return false;
        if (showDepartmentDueSoonPins) return true;

        const isAssignedToUser = pin.assigneeId === user?.id;
        const isFollowedByUser = pin.followers?.some(
          (follower) => follower.id === user?.id,
        );

        return isAssignedToUser || isFollowedByUser;
      })
      .sort((a: Pin, b: Pin) => {
        if (!a.dueDateTime && !b.dueDateTime) return 0;
        if (!a.dueDateTime) return 1;
        if (!b.dueDateTime) return -1;
        return (
          new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime()
        );
      });
  }, [pins, showDepartmentDueSoonPins, user?.id]);

  const overduePins = useMemo(
    () =>
      dueSoonPins.filter((pin: Pin) =>
        isPinOverdue(pin.dueDateTime, !!pin.completion, tenantTimezone),
      ),
    [dueSoonPins, tenantTimezone],
  );

  const visibleDueSoonPins = dueSoonPins.slice(0, MAX_DUE_SOON_ITEMS);
  const visibleNotifications = notifications.slice(0, MAX_NOTIFICATION_ITEMS);
  const cardCount = 2 + (showTeamPins ? 1 : 0) + (showIncidents ? 1 : 0);
  const firstName = user?.firstName || "there";

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="space-y-1">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-5 w-72" />
        </div>
        <MetricsSkeleton count={cardCount} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SectionSkeleton lines={3} />
          <SectionSkeleton lines={3} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Greeting + Date */}
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
            Overview
          </p>
          <h1 className="mt-2 text-[2rem] font-semibold tracking-tight text-heading">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground/75">
            {formatDate()}
          </p>
        </div>
      </div>

      {/* 2. Hero Metric Cards */}
      <section>
        <div
          className={`grid gap-3 grid-cols-2 ${getMetricGridCols(cardCount)}`}
        >
          <MetricCard
            title="My Pins"
            count={counts.assigned}
            icon={<User className="h-5 w-5 text-muted-foreground" />}
            iconBg="bg-muted"
            onClick={() => handleCardClick("assigned")}
          />
          <MetricCard
            title="Following"
            count={counts.following}
            icon={<Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
            iconBg="bg-blue-500/10"
            onClick={() => handleCardClick("following")}
          />
          {showTeamPins && (
            <MetricCard
              title="Team Pins"
              count={counts.team}
              icon={
                <Users className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              }
              iconBg="bg-amber-500/10"
              onClick={() => handleCardClick("team")}
            />
          )}
          {showIncidents && (
            <MetricCard
              title="Active Incidents"
              count={incidentCount}
              icon={
                <Shield className="h-5 w-5 text-red-600 dark:text-red-400" />
              }
              iconBg="bg-red-500/10"
              onClick={() => router.push("/incidents")}
            />
          )}
        </div>
      </section>

      <DailySummaryBanner />

      {/* 4. Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        {/* Overdue & Due Soon */}
        <OverviewSection>
          <OverviewSectionHeader
            icon={
              <Clock className="h-5 w-5 text-orange-500 dark:text-orange-400" />
            }
            title="Overdue & Due Soon"
            subtitle={
              dueSoonPins.length === 0
                ? "All caught up with no upcoming deadlines."
                : overduePins.length > 0
                  ? `${overduePins.length} overdue, ${dueSoonPins.length - overduePins.length} upcoming`
                  : `${dueSoonPins.length} pin${dueSoonPins.length !== 1 ? "s" : ""} with upcoming deadlines`
            }
            badge={
              dueSoonPins.length > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                  {dueSoonPins.length}
                </span>
              ) : undefined
            }
            accentClassName="bg-orange-500/10 border-orange-500/10"
          />
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {dueSoonPins.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground/70">
                <div className="mb-3 rounded-2xl bg-muted p-3">
                  <Clock className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-muted-foreground/80">
                  No pins due soon
                </p>
                <p className="mt-1 max-w-56 text-xs text-muted-foreground/65">
                  Upcoming deadlines will show up here as work gets scheduled.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {visibleDueSoonPins.map((pin: Pin) => (
                  <div key={pin.id} className="flex-1 min-w-0">
                    <PinCard pin={pin} comfortable />
                  </div>
                ))}
              </div>
            )}
          </div>
          {dueSoonPins.length > 0 && (
            <OverviewSectionFooter href="/pins">
              View all {dueSoonPins.length} pins
            </OverviewSectionFooter>
          )}
        </OverviewSection>

        {/* Unread notifications */}
        <OverviewSection>
          <OverviewSectionHeader
            icon={<Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
            title="Unread"
            subtitle={
              unreadCount === 0
                ? "All caught up."
                : `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`
            }
            badge={
              unreadCount > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  {unreadCount}
                </span>
              ) : undefined
            }
            action={
              unreadCount > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground/70 hover:text-foreground"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => markAllAsRead.mutate()}
                      disabled={markAllAsRead.isPending}
                    >
                      <CheckCheck className="mr-2 h-4 w-4" />
                      Mark all as read
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : undefined
            }
            accentClassName="bg-blue-500/10 border-blue-500/10"
            showDivider={false}
          />
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {activityLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground/70">
                <div className="mb-3 rounded-2xl bg-muted p-3">
                  <Bell className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium text-muted-foreground/80">
                  All caught up
                </p>
                <p className="mt-1 max-w-56 text-xs text-muted-foreground/65">
                  New activity and mentions will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleNotifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                  />
                ))}
              </div>
            )}
          </div>
          {notifications.length > 0 && (
            <OverviewSectionFooter href="/notifications">
              View all notifications
            </OverviewSectionFooter>
          )}
        </OverviewSection>
      </div>

      <YourProjects />

      {/* 5. Equipment Offline — managers only */}
      <OutOfServiceEquipment />
    </div>
  );
}
