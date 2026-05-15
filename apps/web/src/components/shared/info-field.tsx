import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type InfoFieldColor =
  | "blue"
  | "green"
  | "red"
  | "orange"
  | "purple"
  | "amber"
  | "gray";

const colorMap: Record<InfoFieldColor, { bg: string; text: string }> = {
  blue: { bg: "bg-blue-500/10", text: "text-blue-600 dark:text-blue-400" },
  green: { bg: "bg-green-500/10", text: "text-green-600 dark:text-green-400" },
  red: { bg: "bg-red-500/10", text: "text-red-600 dark:text-red-400" },
  orange: {
    bg: "bg-orange-500/10",
    text: "text-orange-600 dark:text-orange-400",
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-600 dark:text-purple-400",
  },
  amber: { bg: "bg-amber-500/10", text: "text-amber-600 dark:text-amber-400" },
  gray: { bg: "bg-muted", text: "text-muted-foreground" },
};

interface InfoFieldProps {
  icon: ReactNode;
  color: InfoFieldColor;
  label?: string;
  value?: ReactNode;
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
  iconSize?: "sm" | "md";
}

export function InfoField({
  icon,
  color,
  label,
  value,
  children,
  onClick,
  className,
  iconSize = "sm",
}: InfoFieldProps) {
  const { bg, text } = colorMap[color];
  const sizeClasses = iconSize === "sm" ? "w-8 h-8" : "w-10 h-10";
  const content = children ?? value;

  const inner = (
    <>
      <div
        className={cn(
          sizeClasses,
          "rounded-lg flex items-center justify-center shrink-0",
          bg,
        )}
      >
        <span className={text}>{icon}</span>
      </div>
      {(label || content) && (
        <div className="flex-1 min-w-0">
          {label && (
            <span className="text-xs text-muted-foreground block">{label}</span>
          )}
          {content && <div>{content}</div>}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 w-full text-left hover:bg-muted/50 transition-colors rounded-lg",
          className,
        )}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>{inner}</div>
  );
}
