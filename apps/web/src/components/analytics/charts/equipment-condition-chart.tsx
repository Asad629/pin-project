"use client";

import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { Cell, Pie, PieChart } from "recharts";
import type { EquipmentConditionBreakdown } from "../hooks/use-equipment-analytics";

const CONDITION_COLORS: Record<string, string> = {
  EXCELLENT: "hsl(152, 68%, 42%)",
  GOOD: "hsl(217, 91%, 60%)",
  POOR: "hsl(38, 92%, 50%)",
  OUT_OF_SERVICE: "hsl(0, 78%, 58%)",
};

const CONDITION_BG_CLASSES: Record<string, string> = {
  EXCELLENT:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20",
  GOOD: "bg-blue-500/10 text-blue-700 dark:text-blue-400 ring-blue-500/20",
  POOR: "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/20",
  OUT_OF_SERVICE:
    "bg-red-500/10 text-red-700 dark:text-red-400 ring-red-500/20",
};

const CONDITION_LABELS: Record<string, string> = {
  EXCELLENT: "Excellent",
  GOOD: "Good",
  POOR: "Poor",
  OUT_OF_SERVICE: "Out of Service",
};

interface EquipmentConditionChartProps {
  data: EquipmentConditionBreakdown[];
  total: number;
}

const chartConfig = {
  count: { label: "Count" },
  EXCELLENT: { label: "Excellent", color: CONDITION_COLORS.EXCELLENT },
  GOOD: { label: "Good", color: CONDITION_COLORS.GOOD },
  POOR: { label: "Poor", color: CONDITION_COLORS.POOR },
  OUT_OF_SERVICE: {
    label: "Out of Service",
    color: CONDITION_COLORS.OUT_OF_SERVICE,
  },
} satisfies ChartConfig;

interface ConditionTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: EquipmentConditionBreakdown & { label: string } }>;
}

function ConditionTooltip({ active, payload }: ConditionTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-border/50 bg-background px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: CONDITION_COLORS[item.condition] }}
        />
        <p className="font-semibold text-foreground text-xs">{item.label}</p>
      </div>
      <p className="text-muted-foreground text-xs mt-1 pl-[18px] tabular-nums">
        {item.count} items &middot; {item.percentage}%
      </p>
    </div>
  );
}

export function EquipmentConditionChart({
  data,
  total,
}: EquipmentConditionChartProps) {
  if (!data.length || total === 0) {
    return (
      <div className="flex items-center justify-center h-50 text-sm text-muted-foreground/60">
        No equipment data
      </div>
    );
  }

  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({
      ...d,
      label: CONDITION_LABELS[d.condition] || d.condition,
    }));

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-40 w-40 shrink-0">
        <ChartContainer
          config={chartConfig}
          className="h-full w-full aspect-square"
        >
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={72}
              dataKey="count"
              nameKey="condition"
              stroke="none"
              paddingAngle={3}
              cornerRadius={5}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {chartData.map((item) => (
                <Cell
                  key={item.condition}
                  fill={
                    CONDITION_COLORS[item.condition] ||
                    "hsl(var(--muted-foreground))"
                  }
                  className="drop-shadow-sm transition-opacity hover:opacity-80"
                />
              ))}
            </Pie>
            <ChartTooltip content={<ConditionTooltip />} />
            <text
              x="50%"
              y="46%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-foreground text-xl font-bold"
            >
              {total}
            </text>
            <text
              x="50%"
              y="60%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-muted-foreground/60 text-[9px] font-medium uppercase tracking-widest"
            >
              total
            </text>
          </PieChart>
        </ChartContainer>
      </div>

      <div className="grid grid-cols-2 gap-2.5 w-full">
        {chartData.map((item) => (
          <div
            key={item.condition}
            className={cn(
              "relative rounded-lg px-3.5 py-2.5 ring-1 ring-inset transition-all duration-200 hover:scale-[1.02]",
              CONDITION_BG_CLASSES[item.condition],
            )}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
              {item.label}
            </p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-lg font-bold tabular-nums leading-none">
                {item.count}
              </span>
              <span className="text-[11px] font-medium opacity-50 tabular-nums">
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
