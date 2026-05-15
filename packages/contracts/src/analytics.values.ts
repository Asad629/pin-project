export const analyticsPinTypeValues = ["single-instance", "recurring"] as const;

export type AnalyticsPinTypeValue = (typeof analyticsPinTypeValues)[number];
