"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { LocationHotspot } from "@pin/contracts/analytics";
import Link from "next/link";

interface LocationHotspotsChartProps {
  data: LocationHotspot[];
}

export function LocationHotspotsChart({ data }: LocationHotspotsChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-75 text-sm text-muted-foreground/60">
        No location data available
      </div>
    );
  }

  const chartData = data.slice(0, 10);
  const max = Math.max(...chartData.map((d) => d.pinCount), 1);

  return (
    <div className="space-y-2">
      {chartData.map((item) => {
        const label = (
          <span className="text-xs font-medium text-foreground truncate">
            {item.location}
          </span>
        );

        return (
          <div
            key={item.locationId || item.location}
            className="flex items-center gap-3"
          >
            <div className="w-28 shrink-0 truncate">
              {item.locationId ? (
                <Link
                  href={`/locations/${item.locationId}`}
                  className="hover:underline"
                >
                  {label}
                </Link>
              ) : (
                label
              )}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex-1 h-6 rounded-md bg-muted/30 overflow-hidden cursor-default">
                  <div
                    className="h-full rounded-md bg-blue-500/70 transition-all"
                    style={{ width: `${(item.pinCount / max) * 100}%` }}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {item.pinCount} {item.pinCount === 1 ? "pin" : "pins"} &middot;{" "}
                {item.percentageOfTotal}% of total
              </TooltipContent>
            </Tooltip>
            <span className="text-xs font-bold tabular-nums w-8 text-right shrink-0">
              {item.pinCount}
            </span>
          </div>
        );
      })}
    </div>
  );
}
