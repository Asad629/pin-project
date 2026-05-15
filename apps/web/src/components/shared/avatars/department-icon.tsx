"use client";

import type { Department } from "@pin/contracts/entities";
import Image from "next/image";

interface DepartmentIconProps {
  department?: Department | null;
  containerSize?: number;
  size?: number;
  containerStyle?: React.CSSProperties;
  showContainer?: boolean;
  showBorder?: boolean;
  borderWidth?: number;
  borderColor?: string;
  className?: string;
}

export function DepartmentIcon({
  department,
  containerSize = 32,
  size = 16,
  containerStyle,
  showContainer = true,
  showBorder = false,
  borderWidth = 2,
  borderColor = "white",
  className = "",
}: DepartmentIconProps) {
  if (!department?.icon) {
    return null;
  }

  const icon = (
    <Image
      src={department.icon}
      alt={department.name}
      width={size}
      height={size}
      className="object-contain"
      style={{
        width: "auto",
        height: "auto",
        filter: "brightness(0) invert(1)",
      }}
      unoptimized
    />
  );

  if (!showContainer) {
    return icon;
  }

  return (
    <div
      className={`rounded-full flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: containerSize,
        height: containerSize,
        backgroundColor: department.color,
        padding: size / 3,
        ...(showBorder && {
          borderWidth,
          borderColor,
          borderStyle: "solid",
        }),
        ...containerStyle,
      }}
    >
      {icon}
    </div>
  );
}
