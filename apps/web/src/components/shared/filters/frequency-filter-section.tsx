"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import { Check, ChevronsUpDown, Repeat } from "lucide-react";
import { FilterSection } from "./filter-section";

const FREQUENCY_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Biweekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "EVERY_3_MONTHS", label: "Every 3 Months" },
  { value: "EVERY_6_MONTHS", label: "Every 6 Months" },
  { value: "YEARLY", label: "Yearly" },
];

interface FrequencyFilterSectionProps {
  selected: RecurrenceFrequency | null | undefined;
  onChange: (value: RecurrenceFrequency | null) => void;
}

export function FrequencyFilterSection({
  selected,
  onChange,
}: FrequencyFilterSectionProps) {
  return (
    <FilterSection title="Recurring Frequency">
      <Popover modal={false}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
          >
            <Repeat className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
            <span className="text-sm">
              {selected
                ? FREQUENCY_OPTIONS.find((o) => o.value === selected)?.label
                : "All"}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-0" align="start" disablePortal>
          <div className="max-h-48 overflow-y-auto p-2">
            <button
              type="button"
              onClick={() => onChange(null)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
            >
              <Check
                className={cn(
                  "h-3.5 w-3.5",
                  !selected ? "opacity-100" : "opacity-0",
                )}
              />
              <span className="text-sm font-medium">All</span>
            </button>
            {FREQUENCY_OPTIONS.map((option) => {
              const isSelected = selected === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onChange(isSelected ? null : option.value)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
                >
                  <Check
                    className={cn(
                      "h-3.5 w-3.5",
                      isSelected ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span className="text-sm">{option.label}</span>
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </FilterSection>
  );
}
