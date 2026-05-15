"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface HourlyDistributionChartProps {
  data: { hour: number; count: number }[];
  color?: string;
  label?: string;
}

function formatHour(hour: number): string {
  if (hour === 0) return "12a";
  if (hour === 12) return "12p";
  return hour < 12 ? `${hour}a` : `${hour - 12}p`;
}

export function HourlyDistributionChart({
  data,
  color = "hsl(262, 83%, 58%)",
  label = "Count",
}: HourlyDistributionChartProps) {
  const allZero = data.every((d) => d.count === 0);

  if (allZero) {
    return (
      <div className="flex items-center justify-center h-55 text-sm text-muted-foreground/60">
        No data for this period
      </div>
    );
  }

  const chartData = data.map((d) => ({
    ...d,
    label: formatHour(d.hour),
  }));

  const config = {
    count: { label, color },
  } satisfies ChartConfig;

  return (
    <ChartContainer config={config} className="h-55 w-full">
      <BarChart
        data={chartData}
        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
      >
        <CartesianGrid
          vertical={false}
          strokeDasharray="3 3"
          className="stroke-border/40"
        />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          fontSize={10}
          interval={2}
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
              labelFormatter={(_, payload) => {
                const item = payload?.[0]?.payload;
                if (!item) return "";
                const h = item.hour;
                const period = h < 12 ? "AM" : "PM";
                const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
                return `${display}:00 ${period}`;
              }}
            />
          }
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[4, 4, 0, 0]}
          barSize={14}
        />
      </BarChart>
    </ChartContainer>
  );
}
