"use client";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import {
  useNotificationMutations,
  useNotificationUnreadCount,
} from "@/components/notifications/hooks/use-notifications";
import { NotificationsTab } from "@/components/notifications/notifications-tab";
import { HeaderButton } from "@/components/shared/header-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CheckCheck, MoreVertical, Trash2 } from "lucide-react";
import { useState } from "react";

export default function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data: unreadData } = useNotificationUnreadCount();
  const unreadCount = unreadData?.data?.unreadCount ?? 0;
  const { markAllAsRead, clearAll } = useNotificationMutations();

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Notifications
        </h1>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-blue-100 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/18 dark:text-blue-300">
            {unreadCount}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <HeaderButton
            color={unreadOnly ? "blue" : "neutral"}
            onClick={() => setUnreadOnly(!unreadOnly)}
          >
            Unread only
          </HeaderButton>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <HeaderButton iconOnly>
                <MoreVertical className="h-4 w-4" />
              </HeaderButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuItem
                onClick={() => markAllAsRead.mutate()}
                disabled={unreadCount === 0}
              >
                <CheckCheck className="h-4 w-4 mr-2" />
                Mark all as read
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => clearAll.mutate()}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear all
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PageHeader>
      <div className="overflow-y-auto flex-1">
        <div className="px-6 py-8 max-w-2xl mx-auto w-full">
          <NotificationsTab unreadOnly={unreadOnly} />
        </div>
      </div>
    </PageShell>
  );
}
