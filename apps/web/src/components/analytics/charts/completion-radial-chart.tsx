"use client";

import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";

interface CompletionRadialChartProps {
  value: number;
  label: string;
  sublabel?: string;
  size?: "sm" | "md" | "lg";
  colorClass?: string;
}

function getColor(value: number): string {
  if (value >= 80) return "hsl(152, 68%, 42%)";
  if (value >= 50) return "hsl(38, 92%, 50%)";
  return "hsl(0, 78%, 58%)";
}

const chartConfig = {
  value: { label: "Value" },
} satisfies ChartConfig;

const SIZE_MAP = {
  sm: {
    container: "h-30 w-30",
    innerRadius: 38,
    outerRadius: 52,
    fontSize: "text-xl",
    sublabelSize: "text-[9px]",
  },
  md: {
    container: "h-40 w-40",
    innerRadius: 52,
    outerRadius: 68,
    fontSize: "text-2xl",
    sublabelSize: "text-[10px]",
  },
  lg: {
    container: "h-50 w-50",
    innerRadius: 66,
    outerRadius: 86,
    fontSize: "text-3xl",
    sublabelSize: "text-[11px]",
  },
} as const;

export function CompletionRadialChart({
  value,
  label,
  sublabel,
  size = "md",
  colorClass,
}: CompletionRadialChartProps) {
  const color = getColor(value);
  const sizeConfig = SIZE_MAP[size];
  const data = [{ name: label, value: Math.min(value, 100), fill: color }];

  return (
    <div className="flex flex-col items-center gap-1">
      <div className={cn("relative", sizeConfig.container)}>
        <ChartContainer
          config={chartConfig}
          className="h-full w-full aspect-square"
        >
          <RadialBarChart
            data={data}
            startAngle={90}
            endAngle={-270}
            innerRadius={sizeConfig.innerRadius}
            outerRadius={sizeConfig.outerRadius}
            barSize={10}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background={{ fill: "hsl(var(--muted))" }}
              dataKey="value"
              cornerRadius={12}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          </RadialBarChart>
        </ChartContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              "font-bold tabular-nums leading-none tracking-tight",
              sizeConfig.fontSize,
              colorClass,
            )}
            style={colorClass ? undefined : { color }}
          >
            {value.toFixed(0)}%
          </span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-[10.5px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
          {label}
        </p>
        {sublabel && (
          <p
            className={cn(
              "text-muted-foreground/50 mt-0.5",
              sizeConfig.sublabelSize,
            )}
          >
            {sublabel}
          </p>
        )}
      </div>
    </div>
  );
}
