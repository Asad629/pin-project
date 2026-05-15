"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatDurationFromMinutes } from "@/lib/analytics-utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import type { ResponsePhaseTimeline } from "../hooks/use-incident-analytics";

const chartConfig = {
  minutes: {
    label: "Avg Minutes",
    color: "hsl(217, 91%, 60%)",
  },
} satisfies ChartConfig;

const PHASE_COLORS = [
  "hsl(38, 92%, 50%)",
  "hsl(217, 91%, 60%)",
  "hsl(262, 83%, 58%)",
  "hsl(152, 68%, 42%)",
];

interface ResponsePhaseChartProps {
  data: ResponsePhaseTimeline;
}

export function ResponsePhaseChart({ data }: ResponsePhaseChartProps) {
  const chartData = [
    {
      phase: "Dispatch",
      minutes: data.avgDispatchMinutes,
      fill: PHASE_COLORS[0],
    },
    {
      phase: "En Route",
      minutes: data.avgEnRouteMinutes,
      fill: PHASE_COLORS[1],
    },
    {
      phase: "Arrival",
      minutes: data.avgArrivalMinutes,
      fill: PHASE_COLORS[2],
    },
    {
      phase: "On Scene",
      minutes: data.avgOnSceneMinutes,
      fill: PHASE_COLORS[3],
    },
  ];

  const allZero = chartData.every((d) => d.minutes === 0);

  if (allZero) {
    return (
      <div className="flex items-center justify-center h-55 text-sm text-muted-foreground/60">
        No response time data yet
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="h-55 w-full">
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
      >
        <CartesianGrid
          horizontal={false}
          strokeDasharray="3 3"
          className="stroke-border/40"
        />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          fontSize={11}
          tickFormatter={(v: number) => formatDurationFromMinutes(v)}
        />
        <YAxis
          type="category"
          dataKey="phase"
          tickLine={false}
          axisLine={false}
          fontSize={11}
          width={70}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => [
                formatDurationFromMinutes(value as number),
                "Avg Time",
              ]}
            />
          }
        />
        <Bar dataKey="minutes" radius={[0, 6, 6, 0]} barSize={28} />
      </BarChart>
    </ChartContainer>
  );
}
