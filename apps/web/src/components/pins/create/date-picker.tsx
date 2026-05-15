"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  error?: boolean;
  placeholder?: string;
  hideTime?: boolean;
}

function formatTimeValue(date: Date): string {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function DatePicker({
  value,
  onChange,
  error,
  placeholder = "Pick a date & time",
  hideTime = false,
}: DatePickerProps) {
  const handleDateSelect = (date: Date | undefined) => {
    if (!date) {
      onChange(null);
      return;
    }
    if (hideTime) {
      date.setHours(9, 0, 0, 0);
    } else if (value) {
      date.setHours(value.getHours(), value.getMinutes(), 0, 0);
    } else {
      const now = new Date();
      const minutes = now.getMinutes();
      const remainder = minutes % 15;
      const roundedMinutes =
        remainder === 0 ? minutes : minutes + (15 - remainder);
      now.setMinutes(roundedMinutes, 0, 0);
      date.setHours(now.getHours(), now.getMinutes(), 0, 0);
    }
    onChange(date);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const timeStr = e.target.value;
    if (!timeStr || !value) return;
    const [hours, minutes] = timeStr.split(":").map(Number);
    const updated = new Date(value);
    updated.setHours(hours, minutes, 0, 0);
    onChange(updated);
  };

  return (
    <div className="relative flex gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "flex-1 justify-start text-left font-normal",
              !value && "text-muted-foreground",
              error && "border-destructive",
              value && "pr-10",
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value ? format(value, "PPP") : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={value || undefined}
            onSelect={handleDateSelect}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      {value && !hideTime && (
        <Input
          type="time"
          value={formatTimeValue(value)}
          onChange={handleTimeChange}
          className="w-[130px]"
        />
      )}
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 transition-opacity"
          style={{ right: hideTime ? "12px" : "140px" }}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
