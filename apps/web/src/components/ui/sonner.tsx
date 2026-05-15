"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "text-lg px-8 py-6 !gap-3",
          icon: "!mr-3 !flex-shrink-0",
          content: "!ml-0",
          success:
            "bg-green-500/10 border-green-500 text-green-900 dark:text-green-200",
          error: "bg-red-500/10 border-red-500 text-red-900 dark:text-red-200",
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-8 text-green-600" />,
        info: <InfoIcon className="size-8" />,
        warning: <TriangleAlertIcon className="size-8" />,
        error: <OctagonXIcon className="size-8 text-red-600" />,
        loading: <Loader2Icon className="size-8 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
