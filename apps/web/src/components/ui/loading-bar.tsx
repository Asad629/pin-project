"use client";

import { cn } from "@/lib/utils";

interface LoadingBarProps {
  show: boolean;
  className?: string;
}

export function LoadingBar({ show, className }: LoadingBarProps) {
  if (!show) return null;

  return (
    <div
      className={cn(
        "absolute bottom-0 left-0 right-0 h-0.5 overflow-hidden z-50",
        className,
      )}
      role="progressbar"
      aria-label="Loading"
    >
      <div className="h-full w-full bg-blue-600 animate-loading-bar relative" />
    </div>
  );
}
