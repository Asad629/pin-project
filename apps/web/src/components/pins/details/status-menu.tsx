"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATUS_OPTIONS_MAP } from "@/lib/constants/status";
import type { Pin } from "@pin/contracts/entities";
import { useState } from "react";

interface StatusMenuProps {
  pin: Pin;
  onUpdateStatus: (status: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
  children: React.ReactNode;
}

export function StatusMenu({
  pin,
  onUpdateStatus,
  disabled,
  isLoading,
  children,
}: StatusMenuProps) {
  const [open, setOpen] = useState(false);

  if (disabled || isLoading) {
    return <>{children}</>;
  }

  const currentStatus = pin.completion ? "COMPLETE" : pin.status;

  // Get filtered status options
  const getFilteredStatusOptions = () => {
    const isRecurringChild = pin.recurrence && !pin.recurrenceTemplate;

    // For recurring children, filter out CANCELLED (handled via Cancel Instance modal)
    const excludedStatuses: string[] = ["COMPLETE"];

    if (isRecurringChild) {
      excludedStatuses.push("CANCELLED");
    }

    // Filter out current status and excluded statuses
    return Object.entries(STATUS_OPTIONS_MAP).filter(
      ([status]) =>
        status !== currentStatus && !excludedStatuses.includes(status),
    );
  };

  const availableOptions = getFilteredStatusOptions();

  // If completed, disable status changes
  if (pin.completion) {
    return <>{children}</>;
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <div className="cursor-pointer">{children}</div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {availableOptions.map(([status, config]) => (
          <DropdownMenuItem
            key={status}
            onClick={() => {
              onUpdateStatus(status);
              setOpen(false);
            }}
            className="gap-2"
          >
            <span className={config.iconColor}>{config.icon}</span>
            <span>{config.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
