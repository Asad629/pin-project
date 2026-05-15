"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, shortTimeAgo } from "@/lib/utils";
import type { Notification } from "@pin/contracts/entities";
import { Mail, MailOpen, MoreHorizontal, Shield, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useNotificationMutations } from "./hooks/use-notifications";
import { getIconConfig, isIncidentType } from "./notification-icons";

interface NotificationItemProps {
  notification: Notification;
}

export function NotificationItem({ notification }: NotificationItemProps) {
  const router = useRouter();
  const { markAsRead, markAsUnread, deleteNotification } =
    useNotificationMutations();
  const iconConfig = getIconConfig(notification.type);
  const IconComponent = iconConfig.icon;

  const handleClick = () => {
    if (!notification.isRead) {
      markAsRead.mutate(notification.id);
    }
    if (notification.incidentId) {
      router.push(`/incidents/${notification.incidentId}`);
    } else if (notification.pinId) {
      router.push(`/pins/${notification.pinId}`);
    }
  };

  const handleToggleRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (notification.isRead) {
      markAsUnread.mutate(notification.id);
    } else {
      markAsRead.mutate(notification.id);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNotification.mutate(notification.id);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group relative flex items-center gap-3.5 rounded-2xl border pr-4 pl-8 py-4 cursor-pointer transition-all duration-150",
        "border-border/80 bg-surface/95 hover:bg-surface-alt hover:border-border",
        !notification.isRead &&
          "border-blue-500/25 bg-blue-500/6 dark:border-blue-400/30 dark:bg-blue-400/8",
      )}
    >
      {!notification.isRead && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.12)] dark:shadow-[0_0_0_4px_rgba(96,165,250,0.16)]" />
      )}

      <div className="relative shrink-0">
        {notification.actionByUser && !notification.isSystemAction ? (
          <UserAvatar user={notification.actionByUser} size={36} />
        ) : (
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full",
              iconConfig.bgColor,
            )}
          >
            <IconComponent className={cn("h-4 w-4", iconConfig.iconColor)} />
          </div>
        )}
        {isIncidentType(notification.type) && notification.actionByUser && (
          <div className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500/15 ring-2 ring-surface dark:bg-red-500/20 dark:ring-surface">
            <Shield className="h-2 w-2 text-red-600 dark:text-red-300" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <p
            className={cn(
              "text-sm truncate text-foreground",
              !notification.isRead ? "font-semibold" : "font-medium",
            )}
          >
            {notification.title}
          </p>
          <span className="text-[11px] text-muted-foreground/70 whitespace-nowrap shrink-0">
            {shortTimeAgo(notification.createdAt)}
          </span>
        </div>
        <p className="text-[13px] text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
          {notification.body}
        </p>
      </div>

      <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full text-muted-foreground/70 hover:text-foreground hover:bg-muted"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem onClick={handleToggleRead}>
              {notification.isRead ? (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Mark as unread
                </>
              ) : (
                <>
                  <MailOpen className="h-4 w-4 mr-2" />
                  Mark as read
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-red-600">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
