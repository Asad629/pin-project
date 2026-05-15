"use client";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { format, parseISO } from "date-fns";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { TimeSeriesDataPoint } from "../hooks/use-analytics-timeseries";

interface CreatedVsCompletedChartProps {
  data: TimeSeriesDataPoint[];
}

const chartConfig = {
  pinsCreated: {
    label: "Created",
    color: "hsl(217, 91%, 60%)",
  },
  pinsCompleted: {
    label: "Completed",
    color: "hsl(152, 68%, 42%)",
  },
} satisfies ChartConfig;

export function CreatedVsCompletedChart({
  data,
}: CreatedVsCompletedChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-75 text-sm text-muted-foreground/60">
        No data for this period
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="h-75 w-full">
      <AreaChart
        data={data}
        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="gradCreated" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-pinsCreated)"
              stopOpacity={0.3}
            />
            <stop
              offset="60%"
              stopColor="var(--color-pinsCreated)"
              stopOpacity={0.05}
            />
            <stop
              offset="100%"
              stopColor="var(--color-pinsCreated)"
              stopOpacity={0}
            />
          </linearGradient>
          <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-pinsCompleted)"
              stopOpacity={0.3}
            />
            <stop
              offset="60%"
              stopColor="var(--color-pinsCompleted)"
              stopOpacity={0.05}
            />
            <stop
              offset="100%"
              stopColor="var(--color-pinsCompleted)"
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <CartesianGrid
          vertical={false}
          strokeDasharray="3 3"
          className="stroke-border/40"
        />
        <XAxis
          dataKey="date"
          tickFormatter={(v: string) => format(parseISO(v), "MMM d")}
          tickLine={false}
          axisLine={false}
          tickMargin={12}
          fontSize={11}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          fontSize={11}
          width={40}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(label) =>
                format(parseISO(label as string), "EEEE, MMM d")
              }
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          type="monotone"
          dataKey="pinsCreated"
          stroke="var(--color-pinsCreated)"
          fill="url(#gradCreated)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{
            r: 5,
            strokeWidth: 2,
            stroke: "hsl(var(--background))",
            fill: "var(--color-pinsCreated)",
          }}
        />
        <Area
          type="monotone"
          dataKey="pinsCompleted"
          stroke="var(--color-pinsCompleted)"
          fill="url(#gradCompleted)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{
            r: 5,
            strokeWidth: 2,
            stroke: "hsl(var(--background))",
            fill: "var(--color-pinsCompleted)",
          }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
