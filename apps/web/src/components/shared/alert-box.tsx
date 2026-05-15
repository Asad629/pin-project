import { cn } from "@/lib/utils";

const variantStyles = {
  warning: {
    container: "bg-amber-500/10 border border-amber-500/30",
    title: "text-amber-900 dark:text-amber-200",
    body: "text-amber-700 dark:text-amber-300",
  },
  info: {
    container: "bg-blue-500/10 border border-blue-500/30",
    title: "text-blue-700 dark:text-blue-300",
    body: "text-blue-600",
  },
  error: {
    container: "bg-red-500/10 border border-red-500/30",
    title: "text-red-900 dark:text-red-200",
    body: "text-red-700 dark:text-red-300",
  },
} as const;

type AlertVariant = keyof typeof variantStyles;

interface AlertBoxProps {
  variant: AlertVariant;
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
}

export function AlertBox({
  variant,
  title,
  icon,
  children,
  className,
  titleClassName,
}: AlertBoxProps) {
  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        "flex items-start gap-2 p-3 rounded-lg",
        styles.container,
        className,
      )}
    >
      {icon && <div className="shrink-0 mt-0.5">{icon}</div>}
      <div className="flex-1">
        {title && (
          <p
            className={cn("text-xs font-medium", styles.title, titleClassName)}
          >
            {title}
          </p>
        )}
        <div className={cn("text-xs", styles.body, title && "mt-1")}>
          {children}
        </div>
      </div>
    </div>
  );
}
