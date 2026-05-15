import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ListToolbarProps {
  children?: ReactNode;
  className?: string;
}

export function ListToolbar({ children, className }: ListToolbarProps) {
  return (
    <div className={cn("shrink-0 pb-3", className)}>
      <div className="rounded-2xl bg-surface p-3 border border-transparent">
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      </div>
    </div>
  );
}
