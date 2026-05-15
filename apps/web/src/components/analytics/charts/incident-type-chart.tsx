"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Cell, Pie, PieChart } from "recharts";
import type { TypeBreakdownItem } from "../hooks/use-incident-analytics";

const TYPE_COLORS: Record<string, string> = {
  SECURITY: "hsl(217, 91%, 60%)",
  SAFETY: "hsl(38, 92%, 50%)",
  MEDICAL: "hsl(0, 78%, 58%)",
};

const TYPE_LABELS: Record<string, string> = {
  SECURITY: "Security",
  SAFETY: "Safety",
  MEDICAL: "Medical",
};

const chartConfig = {
  SECURITY: { label: "Security", color: TYPE_COLORS.SECURITY },
  SAFETY: { label: "Safety", color: TYPE_COLORS.SAFETY },
  MEDICAL: { label: "Medical", color: TYPE_COLORS.MEDICAL },
} satisfies ChartConfig;

interface IncidentTypeChartProps {
  data: TypeBreakdownItem[];
}

export function IncidentTypeChart({ data }: IncidentTypeChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-50 text-sm text-muted-foreground/60">
        No data
      </div>
    );
  }

  const chartData = data.map((d) => ({
    ...d,
    fill: TYPE_COLORS[d.type] || "hsl(var(--muted))",
    label: TYPE_LABELS[d.type] || d.type,
  }));

  return (
    <div className="flex items-center gap-6">
      <ChartContainer config={chartConfig} className="h-45 w-45 shrink-0">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent />} />
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={75}
            strokeWidth={2}
            stroke="hsl(var(--background))"
          >
            {chartData.map((entry) => (
              <Cell key={entry.type} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="space-y-2.5 flex-1">
        {chartData.map((item) => (
          <div key={item.type} className="flex items-center gap-3">
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.fill }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">
                {item.label}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold tabular-nums">{item.count}</p>
              <p className="text-[10px] text-muted-foreground/60">
                {item.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
