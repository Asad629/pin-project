"use client";

import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { Department } from "@pin/contracts/entities";
import Image from "next/image";

interface DepartmentIconsStackProps {
  departments: Department[];
  maxVisible?: number;
  size?: "sm" | "md";
  className?: string;
}

export function DepartmentIconsStack({
  departments,
  maxVisible = 10,
  size = "md",
  className,
}: DepartmentIconsStackProps) {
  const visibleDepts = departments.slice(0, maxVisible);
  const remainingCount = departments.length - maxVisible;

  const sizeClasses = {
    sm: {
      container: "w-5 h-5",
      icon: "w-2.5 h-2.5",
      iconSize: 10,
      overflow: "text-2",
    },
    md: {
      container: "w-7 h-7",
      icon: "w-3.5 h-3.5",
      iconSize: 14,
      overflow: "text-xs",
    },
  };

  const s = sizeClasses[size];

  return (
    <div className={cn("flex -space-x-2", className)}>
      {visibleDepts.map((dept, index) => (
        <div
          key={dept.id}
          className={cn(
            s.container,
            "rounded-full flex items-center justify-center border-2 border-background",
          )}
          style={{
            backgroundColor: dept.color || Colors.gray.dark,
            zIndex: index + 1,
          }}
        >
          {dept.icon && (
            <Image
              src={dept.icon}
              alt=""
              width={s.iconSize}
              height={s.iconSize}
              className={s.icon}
              style={{ filter: "brightness(0) invert(1)" }}
              unoptimized
            />
          )}
        </div>
      ))}
      {remainingCount > 0 && (
        <div
          className={cn(
            s.overflow,
            "h-5 min-w-5 px-1 rounded-full flex items-center justify-center border-2 border-background bg-muted text-muted-foreground font-medium",
            size === "md" && "h-7 min-w-7",
          )}
          style={{ zIndex: maxVisible + 1 }}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}
