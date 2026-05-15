import type { Department } from "@pin/contracts/entities";
import { DepartmentIcon } from "./department-icon";

interface DepartmentChipsProps {
  departments: Department[] | undefined | null;
  emptyLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

const SIZE_TOKENS = {
  sm: { container: 18, icon: 11, text: "text-xs", chip: "px-1.5 py-0.5 gap-1" },
  md: { container: 22, icon: 12, text: "text-sm", chip: "px-2 py-0.5 gap-1.5" },
} as const;

export function DepartmentChips({
  departments,
  emptyLabel,
  size = "md",
  className,
}: DepartmentChipsProps) {
  const tokens = SIZE_TOKENS[size];

  if (!departments || departments.length === 0) {
    if (!emptyLabel) return null;
    return (
      <span
        className={`text-muted-foreground ${tokens.text} ${className ?? ""}`}
      >
        {emptyLabel}
      </span>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className ?? ""}`}>
      {departments.map((dept) => (
        <span
          key={dept.id}
          className={`inline-flex items-center rounded-full bg-muted ${tokens.chip}`}
        >
          <DepartmentIcon
            department={dept}
            containerSize={tokens.container}
            size={tokens.icon}
          />
          <span className={`font-medium ${tokens.text}`}>{dept.name}</span>
        </span>
      ))}
    </div>
  );
}
