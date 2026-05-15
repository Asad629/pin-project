"use client";

import { cn } from "@/lib/utils";
import type { MessageWithCustomData } from "@/types/stream-chat";
import { CircleAlert, Cpu, Info, TriangleAlert } from "lucide-react";

const ALERT_CONFIG = {
  info: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    icon: Info,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600 dark:text-blue-400",
    titleColor: "text-blue-800 dark:text-blue-300",
  },
  warning: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    icon: TriangleAlert,
    iconBg: "bg-orange-500/10",
    iconColor: "text-orange-600 dark:text-orange-400",
    titleColor: "text-orange-800 dark:text-orange-300",
  },
  error: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: CircleAlert,
    iconBg: "bg-red-500/10",
    iconColor: "text-red-600 dark:text-red-400",
    titleColor: "text-red-800 dark:text-red-300",
  },
};

export function AlertSystemMessage({
  message,
}: {
  message: MessageWithCustomData;
}) {
  const level = (message.alertLevel as keyof typeof ALERT_CONFIG) || "info";
  const config = ALERT_CONFIG[level];
  const Icon = config.icon;

  let timestamp = "";
  if (message.created_at) {
    const d = new Date(message.created_at as string);
    if (!isNaN(d.getTime())) {
      timestamp = d.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
    }
  }

  return (
    <div className="py-2 px-5 my-2">
      <div className="flex items-baseline gap-2">
        <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
          <Cpu className="w-2.5 h-2.5 text-muted-foreground/70" />
        </div>
        <div className="flex flex-col gap-2 flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground/70 shrink-0">
              System · {timestamp}
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>
          <div
            className={cn(
              "flex items-start w-full max-w-[800] p-4 rounded-6 border shadow-sm transition-all",
              config.bg,
              config.border,
            )}
          >
            <div
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center mr-3 shrink-0",
                config.iconBg,
              )}
            >
              <Icon className={cn("w-[18p] h-[18]", config.iconColor)} />
            </div>

            <div className="flex flex-col justify-center min-w-0">
              <h4
                className={cn(
                  "text-base font-bold tracking-tight mb-0.5",
                  config.titleColor,
                )}
              >
                {message.title || "System Alert"}
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed wrap-break-word">
                {message.text as string}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertSystemMessage;
