import { describe, expect, it } from "vitest";

import { cloneRecurrenceSchema } from "@/features/series/validation";
import { recurrenceConfigSchema } from "./validation";

describe("recurrenceConfigSchema", () => {
  it("accepts valid daily config", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "DAILY",
      time: "09:00",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid weekly config", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "WEEKLY",
      time: "09:00",
      day: "Mon",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid hourly config with start and end times", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "HOURLY",
      time: "09:00",
      hourlyStartTime: "09:00",
      hourlyEndTime: "17:00",
    });
    expect(result.success).toBe(true);
  });

  it("rejects hourly without required times", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "HOURLY",
      time: "09:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects hourly with same start and end", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "HOURLY",
      time: "09:00",
      hourlyStartTime: "09:00",
      hourlyEndTime: "09:00",
    });
    expect(result.success).toBe(false);
  });

  it("accepts daysToComplete=0", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "MONTHLY",
      time: "09:00",
      daysToComplete: 0,
    });
    expect(result.success).toBe(true);
  });

  it("rejects daysToComplete=-1", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "MONTHLY",
      time: "09:00",
      daysToComplete: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects daysToComplete=366", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "MONTHLY",
      time: "09:00",
      daysToComplete: 366,
    });
    expect(result.success).toBe(false);
  });

  it("rejects CUSTOM frequency", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "CUSTOM",
      time: "09:00",
    });
    expect(result.success).toBe(false);
  });

  it("accepts undefined (schema is optional)", () => {
    const result = recurrenceConfigSchema.safeParse(undefined);
    expect(result.success).toBe(true);
  });

  it('rejects invalid time "not-a-time"', () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "DAILY",
      time: "not-a-time",
    });
    expect(result.success).toBe(false);
  });

  it('rejects out-of-range time "99:99"', () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "DAILY",
      time: "99:99",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty time string", () => {
    const result = recurrenceConfigSchema.safeParse({
      enabled: true,
      frequency: "DAILY",
      time: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts all valid frequencies", () => {
    const frequencies = [
      "HOURLY",
      "DAILY",
      "WEEKLY",
      "BIWEEKLY",
      "MONTHLY",
      "EVERY_3_MONTHS",
      "EVERY_6_MONTHS",
      "YEARLY",
    ];
    for (const freq of frequencies) {
      const data: Record<string, unknown> = {
        enabled: true,
        frequency: freq,
        time: "09:00",
      };
      if (freq === "HOURLY") {
        data.hourlyStartTime = "09:00";
        data.hourlyEndTime = "17:00";
      }
      const result = recurrenceConfigSchema.safeParse(data);
      expect(result.success).toBe(true);
    }
  });
});

describe("cloneRecurrenceSchema", () => {
  it("accepts valid config", () => {
    const result = cloneRecurrenceSchema.safeParse({
      frequency: "DAILY",
      time: "09:00",
    });
    expect(result.success).toBe(true);
  });

  it("rejects CUSTOM frequency", () => {
    const result = cloneRecurrenceSchema.safeParse({
      frequency: "CUSTOM",
      time: "09:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid time format", () => {
    const result = cloneRecurrenceSchema.safeParse({
      frequency: "DAILY",
      time: "25:00",
    });
    expect(result.success).toBe(false);
  });
});
