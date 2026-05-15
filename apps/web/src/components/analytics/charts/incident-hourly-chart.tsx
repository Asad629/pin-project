"use client";

import type { HourlyDistributionItem } from "../hooks/use-incident-analytics";
import { HourlyDistributionChart } from "./hourly-distribution-chart";

interface IncidentHourlyChartProps {
  data: HourlyDistributionItem[];
}

export function IncidentHourlyChart({ data }: IncidentHourlyChartProps) {
  return (
    <HourlyDistributionChart
      data={data}
      color="hsl(262, 83%, 58%)"
      label="Incidents"
    />
  );
}
