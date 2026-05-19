import { analyticsIncidentsQuerySchema } from "@pin/contracts/analytics";
import { describe, expect, it } from "vitest";
import { resolveAnalyticsDateRange } from "./resolve-analytics-date-range";

describe("analytics date range limits", () => {
  it("rejects ranges longer than 90 days", () => {
    const result = analyticsIncidentsQuerySchema.safeParse({
      dateRange: "2020-01-01T00:00:00.000Z,2025-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(false);
  });

  it("accepts ranges within 90 days", () => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 30);

    const result = analyticsIncidentsQuerySchema.safeParse({
      dateRange: `${start.toISOString()},${end.toISOString()}`,
    });
    expect(result.success).toBe(true);
  });

  it("defaults missing dateRange to a 90-day window", () => {
    const resolved = resolveAnalyticsDateRange();
    const [startStr, endStr] = resolved.split(",");
    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();
    const spanDays = (end - start) / (24 * 60 * 60 * 1000);

    expect(spanDays).toBeGreaterThanOrEqual(89);
    expect(spanDays).toBeLessThanOrEqual(90);
  });
});
