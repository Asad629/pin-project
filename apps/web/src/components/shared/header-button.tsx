import { cn } from "@/lib/utils";
import { forwardRef } from "react";

type HeaderButtonColor = "blue" | "orange" | "red" | "green" | "neutral";

const colorStyles: Record<HeaderButtonColor, string> = {
  blue: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30 hover:bg-blue-500/25",
  orange:
    "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30 hover:bg-orange-500/25",
  red: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30 hover:bg-red-500/25",
  green:
    "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30 hover:bg-green-500/25",
  neutral: "bg-surface border-border text-foreground hover:bg-muted/50",
};

const baseStyles =
  "inline-flex items-center gap-1.5 text-sm font-medium pl-3 pr-3.5 py-1.5 rounded-full border transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

const iconOnlyStyles =
  "inline-flex items-center justify-center w-8 h-8 rounded-full border border-border bg-surface text-foreground hover:bg-muted/50 transition-colors";

interface HeaderButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: HeaderButtonColor;
  iconOnly?: boolean;
}

export const HeaderButton = forwardRef<HTMLButtonElement, HeaderButtonProps>(
  ({ color = "neutral", iconOnly, className, ...props }, ref) => {
    if (iconOnly) {
      return (
        <button
          ref={ref}
          className={cn(iconOnlyStyles, className)}
          {...props}
        />
      );
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, colorStyles[color], className)}
        {...props}
      />
    );
  },
);
HeaderButton.displayName = "HeaderButton";

export const headerButtonStyles = (
  color: HeaderButtonColor = "neutral",
  extra?: string,
) => cn(baseStyles, colorStyles[color], extra);
