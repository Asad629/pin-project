"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

interface DateRangeFilterProps {
  from: string | undefined;
  to: string | undefined;
  onChange: (from: string | undefined, to: string | undefined) => void;
  startMonth?: Date;
}

export function DateRangeFilter({
  from,
  to,
  onChange,
  startMonth = new Date(2020, 0),
}: DateRangeFilterProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-8 px-2 justify-start text-left font-normal w-full",
            !from && !to && "text-muted-foreground",
          )}
        >
          <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
          {from || to ? (
            <>
              {from ? format(new Date(from), "MM/dd/yy") : "Start"}
              {" – "}
              {to ? format(new Date(to), "MM/dd/yy") : "End"}
            </>
          ) : (
            "Select date range"
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          captionLayout="dropdown"
          startMonth={startMonth}
          endMonth={new Date()}
          selected={{
            from: from ? new Date(from) : undefined,
            to: to ? new Date(to) : undefined,
          }}
          onSelect={(range) => {
            onChange(range?.from?.toISOString(), range?.to?.toISOString());
          }}
          disabled={(date) => date > new Date()}
          numberOfMonths={1}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
