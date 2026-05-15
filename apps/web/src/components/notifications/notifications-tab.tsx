"use client";

import { Spinner } from "@/components/ui/spinner";
import { AlertCircle, Bell } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { useNotificationsInfinite } from "./hooks/use-notifications";
import { NotificationItem } from "./notification-item";
import { categorizeNotificationsByDate } from "./utils";

interface NotificationsTabProps {
  unreadOnly: boolean;
}

export function NotificationsTab({ unreadOnly }: NotificationsTabProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNotificationsInfinite(unreadOnly);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const notifications = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  );

  const sections = useMemo(
    () => categorizeNotificationsByDate(notifications),
    [notifications],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner className="h-5 w-5 text-muted-foreground/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground/70">
        <AlertCircle className="h-10 w-10 mb-3" />
        <p className="text-sm font-medium text-muted-foreground/70">
          Failed to load notifications
        </p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground/70">
        <Bell className="h-10 w-10 mb-4" />
        <p className="text-sm font-medium text-muted-foreground/70">
          {unreadOnly ? "No unread notifications" : "No notifications yet"}
        </p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          {unreadOnly
            ? "Switch to all notifications to see your history."
            : "You'll see notifications here when there's activity."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-widest mb-3 px-1">
            {section.title}
          </p>
          <div className="space-y-2">
            {section.data.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
              />
            ))}
          </div>
        </div>
      ))}

      <div ref={loadMoreRef} className="py-2">
        {isFetchingNextPage && (
          <div className="flex justify-center">
            <Spinner className="h-4 w-4 text-muted-foreground/70" />
          </div>
        )}
      </div>
    </div>
  );
}
