"use client";

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatDurationFromHours } from "@/lib/analytics-utils";
import type { StatusFlowItem } from "@pin/contracts/analytics";
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts";

const STATUS_LABELS: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  BLOCKED: "Blocked",
  COMPLETE: "Complete",
};

const STATUS_COLORS: Record<string, string> = {
  TODO: "hsl(217, 91%, 60%)",
  IN_PROGRESS: "hsl(262, 83%, 58%)",
  BLOCKED: "hsl(0, 84%, 60%)",
  COMPLETE: "hsl(152, 68%, 42%)",
};

interface PinLifecycleChartProps {
  data: StatusFlowItem[];
}

const chartConfig = {
  avgTimeInStatusHours: {
    label: "Avg Time",
  },
} satisfies ChartConfig;

interface LifecycleTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: StatusFlowItem & { label: string } }>;
}

function LifecycleTooltip({ active, payload }: LifecycleTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-foreground">{item.label}</p>
      <div className="mt-1.5 space-y-0.5 text-muted-foreground">
        <p>
          Avg time:{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {formatDurationFromHours(item.avgTimeInStatusHours)}
          </span>
        </p>
        <p>
          Transitions:{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {item.transitionCount.toLocaleString()}
          </span>
        </p>
      </div>
    </div>
  );
}

export function PinLifecycleChart({ data }: PinLifecycleChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-70 text-sm text-muted-foreground/60">
        No status flow data yet
      </div>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    label: STATUS_LABELS[item.status] || item.status,
  }));

  return (
    <ChartContainer config={chartConfig} className="h-70 w-full">
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 4, right: 24, left: 0, bottom: 0 }}
      >
        <XAxis
          type="number"
          tickFormatter={(v: number) => formatDurationFromHours(v)}
          tickLine={false}
          axisLine={false}
          fontSize={11}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={90}
          tickLine={false}
          axisLine={false}
          fontSize={12}
        />
        <ChartTooltip cursor={false} content={<LifecycleTooltip />} />
        <Bar
          dataKey="avgTimeInStatusHours"
          radius={[0, 8, 8, 0]}
          barSize={28}
          animationDuration={800}
          animationEasing="ease-out"
        >
          {chartData.map((item) => (
            <Cell
              key={item.status}
              fill={
                STATUS_COLORS[item.status] || "hsl(var(--muted-foreground))"
              }
              className="drop-shadow-sm"
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
