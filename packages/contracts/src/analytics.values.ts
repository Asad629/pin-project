export const ANALYTICS_MAX_DATE_RANGE_DAYS = 90;

export const analyticsPinTypeValues = ["single-instance", "recurring"] as const;

export type AnalyticsPinTypeValue = (typeof analyticsPinTypeValues)[number];
