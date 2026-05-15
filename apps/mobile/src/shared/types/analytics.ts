export type DateRangeOption = "today" | "last7days" | "last30days" | "custom";

export interface DateRange {
  option: DateRangeOption;
  startDate?: Date;
  endDate?: Date;
}

export const DATE_RANGE_OPTIONS = [
  { key: "today" as const, label: "Today" },
  { key: "last7days" as const, label: "Last 7 days" },
  { key: "last30days" as const, label: "Last 30 days" },
] as const;
