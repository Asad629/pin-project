import { TZDate } from "@date-fns/tz";
import { addDays } from "date-fns";
import { describe, expect, it } from "vitest";

import {
  advanceByFrequency,
  advanceHourlyOccurrence,
  advanceToNextOccurrence,
  calculateDueDateTime,
  calculateEndDateFromOccurrences,
  calculateNextHourlyOccurrence,
  calculateNextOccurrence,
  calculateProjectedOccurrences,
  DAY_NAMES,
} from "./calculations";
import type { SchedulingContext } from "./types";

const TZ = "America/New_York";

const tz = (year: number, month: number, day: number, hour = 0, minute = 0) =>
  new TZDate(year, month, day, hour, minute, 0, TZ);

const baseScheduling: SchedulingContext = {
  daysToComplete: 0,
  hourlyStartTime: null,
  hourlyEndTime: null,
};

describe("advanceByFrequency", () => {
  it("HOURLY adds 1 hour", () => {
    const result = advanceByFrequency(tz(2025, 5, 15, 9, 0), "HOURLY");
    expect(result.getHours()).toBe(10);
  });

  it("DAILY adds 1 day", () => {
    const result = advanceByFrequency(tz(2025, 5, 15), "DAILY");
    expect(result.getDate()).toBe(16);
  });

  it("WEEKLY adds 7 days", () => {
    const result = advanceByFrequency(tz(2025, 5, 15), "WEEKLY");
    expect(result.getDate()).toBe(22);
  });

  it("MONTHLY adds 1 month", () => {
    const result = advanceByFrequency(tz(2025, 5, 15), "MONTHLY");
    expect(result.getMonth()).toBe(6);
    expect(result.getDate()).toBe(15);
  });

  it("BIWEEKLY adds 14 days", () => {
    const result = advanceByFrequency(tz(2025, 5, 15), "BIWEEKLY");
    expect(result.getDate()).toBe(29);
  });

  it("EVERY_3_MONTHS adds 3 months", () => {
    const result = advanceByFrequency(tz(2025, 0, 15), "EVERY_3_MONTHS");
    expect(result.getMonth()).toBe(3);
  });

  it("EVERY_6_MONTHS adds 6 months", () => {
    const result = advanceByFrequency(tz(2025, 0, 15), "EVERY_6_MONTHS");
    expect(result.getMonth()).toBe(6);
  });

  it("YEARLY adds 1 year", () => {
    const result = advanceByFrequency(tz(2025, 5, 15), "YEARLY");
    expect(result.getFullYear()).toBe(2026);
  });

  it("Jan 31 + 1 month → Feb 28 (non-leap, no anchor)", () => {
    const result = advanceByFrequency(tz(2025, 0, 31), "MONTHLY");
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(28);
  });

  it("Feb 29 2024 + 1 year → Feb 28 2025 (no anchor)", () => {
    const result = advanceByFrequency(tz(2024, 1, 29), "YEARLY");
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(28);
  });

  it("anchor day prevents drift: Feb 28 + MONTHLY with anchor 31 → Mar 31", () => {
    const result = advanceByFrequency(tz(2025, 1, 28), "MONTHLY", 31);
    expect(result.getMonth()).toBe(2);
    expect(result.getDate()).toBe(31);
  });

  it("anchor day clamps: Mar 31 + MONTHLY with anchor 31 → Apr 30", () => {
    const result = advanceByFrequency(tz(2025, 2, 31), "MONTHLY", 31);
    expect(result.getMonth()).toBe(3);
    expect(result.getDate()).toBe(30);
  });

  it("anchor day multi-step: Jan 31 → Feb 28 → Mar 31", () => {
    const step1 = advanceByFrequency(tz(2025, 0, 31), "MONTHLY", 31);
    expect(step1.getMonth()).toBe(1);
    expect(step1.getDate()).toBe(28);

    const step2 = advanceByFrequency(step1, "MONTHLY", 31);
    expect(step2.getMonth()).toBe(2);
    expect(step2.getDate()).toBe(31);
  });

  it("anchor day with EVERY_3_MONTHS: Jan 31 → Apr 30 → Jul 31", () => {
    const step1 = advanceByFrequency(tz(2025, 0, 31), "EVERY_3_MONTHS", 31);
    expect(step1.getMonth()).toBe(3);
    expect(step1.getDate()).toBe(30);

    const step2 = advanceByFrequency(step1, "EVERY_3_MONTHS", 31);
    expect(step2.getMonth()).toBe(6);
    expect(step2.getDate()).toBe(31);
  });

  it("anchor day with YEARLY: Feb 29 2024 → Feb 28 2025 → Feb 28 2026 → Feb 29 2028", () => {
    const step1 = advanceByFrequency(tz(2024, 1, 29), "YEARLY", 29);
    expect(step1.getFullYear()).toBe(2025);
    expect(step1.getDate()).toBe(28);

    const step2 = advanceByFrequency(step1, "YEARLY", 29);
    expect(step2.getFullYear()).toBe(2026);
    expect(step2.getDate()).toBe(28);

    const step3 = advanceByFrequency(step2, "YEARLY", 29);
    expect(step3.getFullYear()).toBe(2027);
    expect(step3.getDate()).toBe(28);

    const step4 = advanceByFrequency(step3, "YEARLY", 29);
    expect(step4.getFullYear()).toBe(2028);
    expect(step4.getDate()).toBe(29);
  });
});

describe("calculateNextOccurrence", () => {
  it("DAILY: returns same day when time is ahead", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 15, 8, 0),
      "DAILY",
      "10:00",
      undefined,
      TZ,
    );
    expect(result.getDate()).toBe(15);
    expect(result.getHours()).toBe(10);
  });

  it("DAILY: advances to next day when time has passed", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 15, 14, 0),
      "DAILY",
      "10:00",
      undefined,
      TZ,
    );
    expect(result.getDate()).toBe(16);
    expect(result.getHours()).toBe(10);
  });

  it("WEEKLY: jumps to target day ahead in the same week", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 11, 8, 0),
      "WEEKLY",
      "00:00",
      "Fri",
      TZ,
    );
    expect(DAY_NAMES[result.getDay()]).toBe("Fri");
    expect(result.getDate()).toBe(13);
  });

  it("WEEKLY: same-day target stays on that day", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 9, 0, 0),
      "WEEKLY",
      "00:00",
      "Mon",
      TZ,
    );
    expect(result.getDate()).toBe(9);
  });

  it("WEEKLY: target day behind wraps to next week", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 13, 8, 0),
      "WEEKLY",
      "00:00",
      "Mon",
      TZ,
    );
    expect(DAY_NAMES[result.getDay()]).toBe("Mon");
    expect(result.getDate()).toBe(16);
  });

  it("already-past time advances until nextDate >= baseDate", () => {
    const base = tz(2025, 5, 15, 23, 59);
    const result = calculateNextOccurrence(
      base,
      "DAILY",
      "00:00",
      undefined,
      TZ,
    );
    expect(result >= base).toBe(true);
  });
});

describe("calculateNextHourlyOccurrence", () => {
  it("on the hour inside window → returns that hour", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 10, 0),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getHours()).toBe(10);
    expect(result.getMinutes()).toBe(0);
  });

  it("mid-hour inside window → rounds up to next hour", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 10, 30),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getHours()).toBe(11);
  });

  it("past window end → rolls to next day start", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 18, 0),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getDate()).toBe(16);
    expect(result.getHours()).toBe(9);
  });

  it("before window start → jumps to start same day", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 7, 0),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getDate()).toBe(15);
    expect(result.getHours()).toBe(9);
  });

  it("overnight window: inside late portion", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 23, 0),
      "22:00",
      "06:00",
      TZ,
    );
    expect(result.getHours()).toBe(23);
  });

  it("overnight window: before start → jumps to start same day", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 15, 0),
      "22:00",
      "06:00",
      TZ,
    );
    expect(result.getHours()).toBe(22);
  });
});

describe("advanceHourlyOccurrence", () => {
  it("advances to next hour within window", () => {
    const result = advanceHourlyOccurrence(
      tz(2025, 5, 15, 10, 0),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getHours()).toBe(11);
  });

  it("at end of window → wraps to next day start", () => {
    const result = advanceHourlyOccurrence(
      tz(2025, 5, 15, 17, 0),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getDate()).toBe(16);
    expect(result.getHours()).toBe(9);
  });
});

describe("calculateDueDateTime (forward model)", () => {
  it("HOURLY returns nextOccurrence as-is", () => {
    const occ = tz(2025, 5, 15, 10, 0);
    const result = calculateDueDateTime(occ, "HOURLY", baseScheduling, TZ);
    expect(result.getHours()).toBe(10);
    expect(result.getDate()).toBe(15);
  });

  it("DAILY returns nextOccurrence as-is", () => {
    const occ = tz(2025, 5, 15, 10, 0);
    const result = calculateDueDateTime(occ, "DAILY", baseScheduling, TZ);
    expect(result.getDate()).toBe(15);
  });

  it("daysToComplete=0 returns occurrence as-is for all frequencies", () => {
    const occ = tz(2025, 5, 10, 0, 0);
    for (const freq of [
      "WEEKLY",
      "MONTHLY",
      "BIWEEKLY",
      "EVERY_3_MONTHS",
      "EVERY_6_MONTHS",
      "YEARLY",
    ] as const) {
      const result = calculateDueDateTime(occ, freq, baseScheduling, TZ);
      expect(result.getDate()).toBe(10);
    }
  });

  it("WEEKLY with daysToComplete=3 → due = creation + 3 days", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 3,
    };
    const result = calculateDueDateTime(
      tz(2025, 5, 10, 0, 0),
      "WEEKLY",
      scheduling,
      TZ,
    );
    expect(result.getDate()).toBe(13);
    expect(result.getHours()).toBe(0);
  });

  it("MONTHLY with daysToComplete=30 → due = creation + 30 days", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 30,
    };
    const result = calculateDueDateTime(
      tz(2025, 3, 1, 0, 0),
      "MONTHLY",
      scheduling,
      TZ,
    );
    // April 1 + 30 = May 1
    expect(result.getMonth()).toBe(4);
    expect(result.getDate()).toBe(1);
    expect(result.getHours()).toBe(0);
  });

  it("EVERY_3_MONTHS with daysToComplete=30 → due = creation + 30", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 30,
    };
    const result = calculateDueDateTime(
      tz(2025, 3, 1, 0, 0),
      "EVERY_3_MONTHS",
      scheduling,
      TZ,
    );
    // April 1 + 30 = May 1
    expect(result.getMonth()).toBe(4);
    expect(result.getDate()).toBe(1);
  });

  it("end-of-month is a non-issue: Jan 1 + 30 = Jan 31", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 30,
    };
    const result = calculateDueDateTime(
      tz(2025, 0, 1, 0, 0),
      "EVERY_3_MONTHS",
      scheduling,
      TZ,
    );
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(31);
  });

  it("EVERY_6_MONTHS with daysToComplete=14 → due = creation + 14", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 14,
    };
    const result = calculateDueDateTime(
      tz(2025, 0, 15, 0, 0),
      "EVERY_6_MONTHS",
      scheduling,
      TZ,
    );
    // Jan 15 + 14 = Jan 29
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(29);
  });

  it("YEARLY with daysToComplete=365 → due = creation + 365", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 365,
    };
    const result = calculateDueDateTime(
      tz(2025, 0, 1, 0, 0),
      "YEARLY",
      scheduling,
      TZ,
    );
    // Jan 1 2025 + 365 = Jan 1 2026
    expect(result.getFullYear()).toBe(2026);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(1);
  });
});

describe("advanceToNextOccurrence (forward model)", () => {
  it("DAILY → advances by 1 day", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "DAILY", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    expect(next.getDate()).toBe(16);
    expect(result.shouldDeactivate).toBe(false);
  });

  it("MONTHLY → advances by 1 month", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 5, 10),
      { frequency: "MONTHLY", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    expect(next.getMonth()).toBe(6);
    expect(next.getDate()).toBe(10);
  });

  it("EVERY_3_MONTHS → advances by 3 months", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 3, 1),
      { frequency: "EVERY_3_MONTHS", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    // April → July
    expect(next.getMonth()).toBe(6);
    expect(next.getDate()).toBe(1);
  });

  it("EVERY_6_MONTHS → advances by 6 months", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 0, 15),
      { frequency: "EVERY_6_MONTHS", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    // Jan → Jul
    expect(next.getMonth()).toBe(6);
    expect(next.getDate()).toBe(15);
  });

  it("HOURLY → uses advanceHourlyOccurrence", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      hourlyStartTime: "09:00",
      hourlyEndTime: "17:00",
    };
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15, 10, 0),
      { frequency: "HOURLY", timezone: TZ },
      scheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    expect(next.getHours()).toBe(11);
  });

  it("endDateTime before next → shouldDeactivate: true", () => {
    const endDateTime = tz(2025, 5, 15, 12, 0);
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "DAILY", endDateTime, timezone: TZ },
      baseScheduling,
    );
    expect(result.shouldDeactivate).toBe(true);
  });

  it("no endDateTime → shouldDeactivate: false", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "DAILY", endDateTime: null, timezone: TZ },
      baseScheduling,
    );
    expect(result.shouldDeactivate).toBe(false);
  });

  it("endDateTime after next → shouldDeactivate: false", () => {
    const endDateTime = tz(2025, 7, 1);
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "DAILY", endDateTime, timezone: TZ },
      baseScheduling,
    );
    expect(result.shouldDeactivate).toBe(false);
  });
});

describe("calculateEndDateFromOccurrences", () => {
  const makeRecurrence = (overrides: Record<string, unknown>) =>
    ({
      id: "rec-1",
      deletedAt: null,
      frequency: "DAILY",
      nextOccurrence: addDays(new Date(), 1),
      timezone: TZ,
      active: true,
      startDateTime: new Date(),
      endDateTime: null,
      timeOfDay: "09:00",
      dayOfWeek: null,
      pausedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: "tenant-1",
      daysToComplete: 0,
      hourlyStartTime: null,
      hourlyEndTime: null,
      ...overrides,
    }) as any;

  it("1 occurrence → returns nextOccurrence itself", () => {
    const nextOcc = tz(2025, 5, 10);
    const rec = makeRecurrence({ nextOccurrence: nextOcc });
    const result = calculateEndDateFromOccurrences(rec, 1, TZ);
    expect(result.getTime()).toBe(nextOcc.getTime());
  });

  it("daily with 5 occurrences → advances 4 times", () => {
    const nextOcc = tz(2025, 5, 10);
    const rec = makeRecurrence({ nextOccurrence: nextOcc });
    const result = calculateEndDateFromOccurrences(rec, 5, TZ);
    const resultDate = new TZDate(result, TZ);
    expect(resultDate.getDate()).toBe(14); // June 10 + 4 days = June 14
  });

  it("monthly with 3 occurrences → advances 2 months", () => {
    const nextOcc = tz(2025, 5, 10);
    const rec = makeRecurrence({
      frequency: "MONTHLY",
      nextOccurrence: nextOcc,
      daysToComplete: 5,
    });
    const result = calculateEndDateFromOccurrences(rec, 3, TZ);
    const resultDate = new TZDate(result, TZ);
    expect(resultDate.getMonth()).toBe(7); // August (2 advances from June)
  });
});

describe("calculateProjectedOccurrences (forward model)", () => {
  const defaultScheduling: SchedulingContext = {
    daysToComplete: 0,
    hourlyStartTime: null,
    hourlyEndTime: null,
  };

  it("returns requested number of daily projections", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      0,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "DAILY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: defaultScheduling,
      },
      3,
    );

    expect(results).toHaveLength(3);
    const dayDiff =
      (results[1].date.getTime() - results[0].date.getTime()) /
      (1000 * 60 * 60 * 24);
    expect(Math.round(dayDiff)).toBe(1);
  });

  it("returns weekly projections 7 days apart", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      0,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "WEEKLY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: defaultScheduling,
      },
      3,
    );

    expect(results).toHaveLength(3);
    const dayDiff =
      (results[1].date.getTime() - results[0].date.getTime()) /
      (1000 * 60 * 60 * 24);
    expect(Math.round(dayDiff)).toBe(7);
  });

  it("stops at endDateTime boundary", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      0,
      0,
      0,
      TZ,
    );
    const endDate = addDays(nextOcc, 3);

    const results = calculateProjectedOccurrences(
      {
        frequency: "DAILY",
        nextOccurrence: nextOcc,
        endDateTime: endDate,
        timezone: TZ,
        scheduling: defaultScheduling,
      },
      10,
    );

    expect(results.length).toBeLessThanOrEqual(4);
    for (const r of results) {
      expect(r.date.getTime()).toBeLessThanOrEqual(endDate.getTime());
    }
  });

  it("hourly projections use start/end time window", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      9,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "HOURLY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: {
          ...defaultScheduling,
          hourlyStartTime: "09:00",
          hourlyEndTime: "12:00",
        },
      },
      5,
    );

    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      const hour = new TZDate(r.date, TZ).getHours();
      expect(hour).toBeGreaterThanOrEqual(9);
      expect(hour).toBeLessThanOrEqual(12);
    }
  });

  it("dueDate includes daysToComplete offset for non-hourly", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      0,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "WEEKLY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: { ...defaultScheduling, daysToComplete: 7 },
      },
      1,
    );

    expect(results).toHaveLength(1);
    const dayDiff =
      (results[0].dueDate.getTime() - results[0].date.getTime()) /
      (1000 * 60 * 60 * 24);
    expect(Math.round(dayDiff)).toBe(7);
  });

  it("returns empty array when nextOccurrence is past endDateTime", () => {
    const future = addDays(new Date(), 5);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      0,
      0,
      0,
      TZ,
    );
    const endDate = addDays(new Date(), 1);

    const results = calculateProjectedOccurrences(
      {
        frequency: "DAILY",
        nextOccurrence: nextOcc,
        endDateTime: endDate,
        timezone: TZ,
        scheduling: defaultScheduling,
      },
      5,
    );

    expect(results).toHaveLength(0);
  });
});

describe("anchor day: full year MONTHLY cycle", () => {
  it("Jan 31 MONTHLY for 12 months preserves anchor through short months", () => {
    const expectedDays = [28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let current: Date = tz(2025, 0, 31);
    for (let i = 0; i < 11; i++) {
      current = advanceByFrequency(current, "MONTHLY", 31);
      expect(current.getDate()).toBe(expectedDays[i]);
    }
    expect(current.getMonth()).toBe(11);
    expect(current.getDate()).toBe(31);
  });

  it("EVERY_3_MONTHS from May 31 through short months", () => {
    const step1 = advanceByFrequency(tz(2025, 4, 31), "EVERY_3_MONTHS", 31);
    expect(step1.getMonth()).toBe(7);
    expect(step1.getDate()).toBe(31);

    const step2 = advanceByFrequency(step1, "EVERY_3_MONTHS", 31);
    expect(step2.getMonth()).toBe(10);
    expect(step2.getDate()).toBe(30);

    const step3 = advanceByFrequency(step2, "EVERY_3_MONTHS", 31);
    expect(step3.getFullYear()).toBe(2026);
    expect(step3.getMonth()).toBe(1);
    expect(step3.getDate()).toBe(28);

    const step4 = advanceByFrequency(step3, "EVERY_3_MONTHS", 31);
    expect(step4.getMonth()).toBe(4);
    expect(step4.getDate()).toBe(31);
  });

  it("EVERY_6_MONTHS from Jan 31 stays anchored", () => {
    const step1 = advanceByFrequency(tz(2025, 0, 31), "EVERY_6_MONTHS", 31);
    expect(step1.getMonth()).toBe(6);
    expect(step1.getDate()).toBe(31);

    const step2 = advanceByFrequency(step1, "EVERY_6_MONTHS", 31);
    expect(step2.getFullYear()).toBe(2026);
    expect(step2.getMonth()).toBe(0);
    expect(step2.getDate()).toBe(31);
  });

  it("without anchor day, drift is permanent (control test)", () => {
    const step1 = advanceByFrequency(tz(2025, 0, 31), "MONTHLY");
    expect(step1.getDate()).toBe(28);

    const step2 = advanceByFrequency(step1, "MONTHLY");
    expect(step2.getDate()).toBe(28);

    const step3 = advanceByFrequency(step2, "MONTHLY");
    expect(step3.getDate()).toBe(28);
  });
});

describe("anchor day: advanceToNextOccurrence", () => {
  it("MONTHLY with anchor prevents drift across Feb", () => {
    const r1 = advanceToNextOccurrence(
      tz(2025, 0, 31),
      { frequency: "MONTHLY", timezone: TZ, anchorDay: 31 },
      baseScheduling,
    );
    const n1 = new TZDate(r1.nextOccurrence, TZ);
    expect(n1.getMonth()).toBe(1);
    expect(n1.getDate()).toBe(28);

    const r2 = advanceToNextOccurrence(
      r1.nextOccurrence,
      { frequency: "MONTHLY", timezone: TZ, anchorDay: 31 },
      baseScheduling,
    );
    const n2 = new TZDate(r2.nextOccurrence, TZ);
    expect(n2.getMonth()).toBe(2);
    expect(n2.getDate()).toBe(31);
  });

  it("BIWEEKLY advances by 14 days (no anchor needed)", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "BIWEEKLY", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    expect(next.getDate()).toBe(29);
  });

  it("WEEKLY advances by 7 days", () => {
    const result = advanceToNextOccurrence(
      tz(2025, 5, 15),
      { frequency: "WEEKLY", timezone: TZ },
      baseScheduling,
    );
    const next = new TZDate(result.nextOccurrence, TZ);
    expect(next.getDate()).toBe(22);
  });

  it("YEARLY with anchor restores Feb 29 in leap years", () => {
    const r1 = advanceToNextOccurrence(
      tz(2024, 1, 29),
      { frequency: "YEARLY", timezone: TZ, anchorDay: 29 },
      baseScheduling,
    );
    const n1 = new TZDate(r1.nextOccurrence, TZ);
    expect(n1.getFullYear()).toBe(2025);
    expect(n1.getDate()).toBe(28);

    const r2 = advanceToNextOccurrence(
      r1.nextOccurrence,
      { frequency: "YEARLY", timezone: TZ, anchorDay: 29 },
      baseScheduling,
    );
    const n2 = new TZDate(r2.nextOccurrence, TZ);
    expect(n2.getFullYear()).toBe(2026);
    expect(n2.getDate()).toBe(28);

    const r3 = advanceToNextOccurrence(
      r2.nextOccurrence,
      { frequency: "YEARLY", timezone: TZ, anchorDay: 29 },
      baseScheduling,
    );
    const r4 = advanceToNextOccurrence(
      r3.nextOccurrence,
      { frequency: "YEARLY", timezone: TZ, anchorDay: 29 },
      baseScheduling,
    );
    const n4 = new TZDate(r4.nextOccurrence, TZ);
    expect(n4.getFullYear()).toBe(2028);
    expect(n4.getDate()).toBe(29);
  });
});

describe("anchor day: calculateNextOccurrence", () => {
  it("MONTHLY with anchor and time advances past base", () => {
    const result = calculateNextOccurrence(
      tz(2025, 0, 31, 12, 0),
      "MONTHLY",
      "10:00",
      undefined,
      TZ,
      31,
    );
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(28);
    expect(result.getHours()).toBe(10);
  });

  it("EVERY_3_MONTHS with anchor through Apr (30 days)", () => {
    const result = calculateNextOccurrence(
      tz(2025, 0, 31, 12, 0),
      "EVERY_3_MONTHS",
      "00:00",
      undefined,
      TZ,
      31,
    );
    expect(result.getMonth()).toBe(3);
    expect(result.getDate()).toBe(30);
  });
});

describe("date+time: calculateDueDateTime preserves time", () => {
  it("daysToComplete with time param sets due time to specified time", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 2,
    };
    const result = calculateDueDateTime(
      tz(2025, 5, 10, 14, 30),
      "WEEKLY",
      scheduling,
      TZ,
      "14:30",
    );
    expect(result.getDate()).toBe(12);
    expect(result.getHours()).toBe(14);
    expect(result.getMinutes()).toBe(30);
  });

  it("daysToComplete without time param preserves occurrence time", () => {
    const scheduling: SchedulingContext = {
      ...baseScheduling,
      daysToComplete: 3,
    };
    const result = calculateDueDateTime(
      tz(2025, 5, 10, 9, 0),
      "MONTHLY",
      scheduling,
      TZ,
    );
    expect(result.getDate()).toBe(13);
    expect(result.getHours()).toBe(9);
    expect(result.getMinutes()).toBe(0);
  });

  it("daysToComplete=0 returns occurrence as-is with time intact", () => {
    const occ = tz(2025, 5, 10, 15, 45);
    const result = calculateDueDateTime(occ, "WEEKLY", baseScheduling, TZ);
    expect(result.getHours()).toBe(15);
    expect(result.getMinutes()).toBe(45);
  });

  it("DAILY returns occurrence as-is with time intact", () => {
    const occ = tz(2025, 5, 10, 8, 15);
    const result = calculateDueDateTime(occ, "DAILY", baseScheduling, TZ);
    expect(result.getHours()).toBe(8);
    expect(result.getMinutes()).toBe(15);
  });

  it("HOURLY returns occurrence as-is", () => {
    const occ = tz(2025, 5, 10, 11, 0);
    const result = calculateDueDateTime(occ, "HOURLY", baseScheduling, TZ);
    expect(result.getHours()).toBe(11);
    expect(result.getMinutes()).toBe(0);
  });
});

describe("date+time: calculateNextOccurrence with non-midnight times", () => {
  it("WEEKLY at 14:00 produces 2pm occurrence", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 9, 8, 0),
      "WEEKLY",
      "14:00",
      "Mon",
      TZ,
    );
    expect(result.getHours()).toBe(14);
    expect(result.getMinutes()).toBe(0);
    expect(result.getDay()).toBe(1);
  });

  it("MONTHLY at 09:30 produces 9:30am occurrence", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 1, 0, 0),
      "MONTHLY",
      "09:30",
      undefined,
      TZ,
    );
    expect(result.getHours()).toBe(9);
    expect(result.getMinutes()).toBe(30);
  });

  it("BIWEEKLY at 16:00 produces 4pm occurrence", () => {
    const result = calculateNextOccurrence(
      tz(2025, 5, 1, 0, 0),
      "BIWEEKLY",
      "16:00",
      undefined,
      TZ,
    );
    expect(result.getHours()).toBe(16);
    expect(result.getMinutes()).toBe(0);
  });

  it("YEARLY at 10:15 produces 10:15am occurrence", () => {
    const result = calculateNextOccurrence(
      tz(2025, 0, 1, 0, 0),
      "YEARLY",
      "10:15",
      undefined,
      TZ,
    );
    expect(result.getHours()).toBe(10);
    expect(result.getMinutes()).toBe(15);
  });
});

describe("date+time: calculateProjectedOccurrences preserves time", () => {
  it("WEEKLY at 14:00 with daysToComplete=2 → due at 14:00 two days later", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      14,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "WEEKLY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: { ...baseScheduling, daysToComplete: 2 },
      },
      1,
    );

    expect(results).toHaveLength(1);
    const dueDate = new TZDate(results[0].dueDate, TZ);
    expect(dueDate.getHours()).toBe(14);
    expect(dueDate.getMinutes()).toBe(0);
    const dayDiff = Math.round(
      (results[0].dueDate.getTime() - results[0].date.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    expect(dayDiff).toBe(2);
  });

  it("DAILY at 09:00 → all occurrences at 09:00", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      9,
      0,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "DAILY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: baseScheduling,
      },
      3,
    );

    expect(results).toHaveLength(3);
    for (const r of results) {
      const d = new TZDate(r.date, TZ);
      expect(d.getHours()).toBe(9);
      expect(d.getMinutes()).toBe(0);
    }
  });

  it("MONTHLY at 15:30 → dueDate at 15:30 same day when daysToComplete=0", () => {
    const future = addDays(new Date(), 1);
    const nextOcc = new TZDate(
      future.getFullYear(),
      future.getMonth(),
      future.getDate(),
      15,
      30,
      0,
      TZ,
    );

    const results = calculateProjectedOccurrences(
      {
        frequency: "MONTHLY",
        nextOccurrence: nextOcc,
        timezone: TZ,
        scheduling: baseScheduling,
      },
      1,
    );

    expect(results).toHaveLength(1);
    const dueDate = new TZDate(results[0].dueDate, TZ);
    expect(dueDate.getHours()).toBe(15);
    expect(dueDate.getMinutes()).toBe(30);
  });
});

describe("anchor day: calculateProjectedOccurrences", () => {
  const defaultScheduling: SchedulingContext = {
    daysToComplete: 0,
    hourlyStartTime: null,
    hourlyEndTime: null,
  };

  it("MONTHLY projections with anchor=31 through a full year", () => {
    const results = calculateProjectedOccurrences(
      {
        frequency: "MONTHLY",
        nextOccurrence: tz(2027, 0, 31),
        timezone: TZ,
        scheduling: defaultScheduling,
        anchorDay: 31,
      },
      12,
    );

    expect(results).toHaveLength(12);
    const days = results.map((r) => new TZDate(r.date, TZ).getDate());
    expect(days).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  });

  it("BIWEEKLY projections are 14 days apart", () => {
    const results = calculateProjectedOccurrences(
      {
        frequency: "BIWEEKLY",
        nextOccurrence: tz(2027, 5, 1),
        timezone: TZ,
        scheduling: defaultScheduling,
      },
      3,
    );

    expect(results).toHaveLength(3);
    const dayDiff =
      (results[1].date.getTime() - results[0].date.getTime()) /
      (1000 * 60 * 60 * 24);
    expect(Math.round(dayDiff)).toBe(14);
  });

  it("EVERY_3_MONTHS with anchor=31 projects correctly", () => {
    const results = calculateProjectedOccurrences(
      {
        frequency: "EVERY_3_MONTHS",
        nextOccurrence: tz(2027, 0, 31),
        timezone: TZ,
        scheduling: defaultScheduling,
        anchorDay: 31,
      },
      4,
    );

    expect(results).toHaveLength(4);
    const months = results.map((r) => new TZDate(r.date, TZ).getMonth());
    const days = results.map((r) => new TZDate(r.date, TZ).getDate());
    expect(months).toEqual([0, 3, 6, 9]);
    expect(days).toEqual([31, 30, 31, 31]);
  });
});

describe("calculateEndDateFromOccurrences (anchor day)", () => {
  const makeRecurrence = (overrides: Record<string, unknown>) =>
    ({
      id: "rec-1",
      deletedAt: null,
      frequency: "DAILY",
      nextOccurrence: addDays(new Date(), 1),
      timezone: TZ,
      active: true,
      startDateTime: new Date(),
      endDateTime: null,
      timeOfDay: "09:00",
      dayOfWeek: null,
      pausedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: "tenant-1",
      daysToComplete: 0,
      hourlyStartTime: null,
      hourlyEndTime: null,
      ...overrides,
    }) as any;

  it("MONTHLY 12 occurrences from Jan 31 ends at Dec 31", () => {
    const startDate = tz(2025, 0, 31);
    const rec = makeRecurrence({
      frequency: "MONTHLY",
      startDateTime: startDate,
      nextOccurrence: startDate,
    });
    const result = calculateEndDateFromOccurrences(rec, 12, TZ);
    const resultDate = new TZDate(result, TZ);
    expect(resultDate.getMonth()).toBe(11);
    expect(resultDate.getDate()).toBe(31);
  });

  it("EVERY_3_MONTHS 4 occurrences from Jan 31", () => {
    const startDate = tz(2025, 0, 31);
    const rec = makeRecurrence({
      frequency: "EVERY_3_MONTHS",
      startDateTime: startDate,
      nextOccurrence: startDate,
    });
    const result = calculateEndDateFromOccurrences(rec, 4, TZ);
    const resultDate = new TZDate(result, TZ);
    expect(resultDate.getMonth()).toBe(9);
    expect(resultDate.getDate()).toBe(31);
  });

  it("YEARLY 5 occurrences from Feb 29 2024 reaches 2028", () => {
    const startDate = tz(2024, 1, 29);
    const rec = makeRecurrence({
      frequency: "YEARLY",
      startDateTime: startDate,
      nextOccurrence: startDate,
    });
    const result = calculateEndDateFromOccurrences(rec, 5, TZ);
    const resultDate = new TZDate(result, TZ);
    expect(resultDate.getFullYear()).toBe(2028);
    expect(resultDate.getMonth()).toBe(1);
    expect(resultDate.getDate()).toBe(29);
  });
});

describe("DST transitions", () => {
  it("advanceByFrequency DAILY across spring forward (Mar 9 2025)", () => {
    const beforeDst = tz(2025, 2, 8);
    const result = advanceByFrequency(beforeDst, "DAILY");
    expect(result.getDate()).toBe(9);
    expect(result.getMonth()).toBe(2);
  });

  it("advanceByFrequency MONTHLY across spring forward", () => {
    const feb = tz(2025, 1, 15);
    const result = advanceByFrequency(feb, "MONTHLY");
    expect(result.getMonth()).toBe(2);
    expect(result.getDate()).toBe(15);
  });

  it("advanceByFrequency DAILY across fall back (Nov 2 2025)", () => {
    const beforeFb = tz(2025, 10, 1);
    const result = advanceByFrequency(beforeFb, "DAILY");
    expect(result.getDate()).toBe(2);
    expect(result.getMonth()).toBe(10);
  });

  it("calculateNextOccurrence DAILY time preserved across spring forward", () => {
    const result = calculateNextOccurrence(
      tz(2025, 2, 8, 8, 0),
      "DAILY",
      "10:00",
      undefined,
      TZ,
    );
    expect(result.getDate()).toBe(8);
    expect(result.getHours()).toBe(10);
  });

  it("calculateNextHourlyOccurrence during spring forward skips missing hour", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 2, 9, 1, 0),
      "01:00",
      "04:00",
      TZ,
    );
    expect(result.getHours()).toBe(1);
  });

  it("hourly window across fall back handles ambiguous hour", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 10, 2, 0, 0),
      "00:00",
      "04:00",
      TZ,
    );
    expect(result.getHours()).toBe(0);
  });
});

describe("hourly edge cases", () => {
  it("advanceHourlyOccurrence wraps overnight window", () => {
    const result = advanceHourlyOccurrence(
      tz(2025, 5, 15, 23, 0),
      "22:00",
      "02:00",
      TZ,
    );
    expect(result.getHours()).toBe(0);
    expect(result.getDate()).toBe(16);
  });

  it("calculateNextHourlyOccurrence at exact end of window → next day start", () => {
    const result = calculateNextHourlyOccurrence(
      tz(2025, 5, 15, 17, 30),
      "09:00",
      "17:00",
      TZ,
    );
    expect(result.getDate()).toBe(16);
    expect(result.getHours()).toBe(9);
  });

  it("consecutive hourly advances stay in window", () => {
    let current: Date = tz(2025, 5, 15, 9, 0);
    const hours: number[] = [];
    for (let i = 0; i < 9; i++) {
      hours.push(new TZDate(current, TZ).getHours());
      current = advanceHourlyOccurrence(current, "09:00", "17:00", TZ);
    }
    expect(hours).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
  });
});

describe("real-world examples by frequency", () => {
  const advance = (
    start: Date,
    frequency: Parameters<typeof advanceByFrequency>[1],
    steps: number,
    anchorDay?: number,
  ) => {
    const dates: Date[] = [start];
    let current = start;
    for (let i = 0; i < steps; i++) {
      current = advanceByFrequency(current, frequency, anchorDay);
      dates.push(current);
    }
    return dates;
  };

  const fmt = (d: Date) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  };

  describe("HOURLY", () => {
    it("9am-5pm window: 9 pins created per day, resets next morning", () => {
      let current: Date = tz(2025, 5, 15, 9, 0);
      const collected: string[] = [];
      for (let i = 0; i < 12; i++) {
        collected.push(
          `${new TZDate(current, TZ).getDate()}@${new TZDate(
            current,
            TZ,
          ).getHours()}`,
        );
        current = advanceHourlyOccurrence(current, "09:00", "17:00", TZ);
      }
      expect(collected).toEqual([
        "15@9",
        "15@10",
        "15@11",
        "15@12",
        "15@13",
        "15@14",
        "15@15",
        "15@16",
        "15@17",
        "16@9",
        "16@10",
        "16@11",
      ]);
    });
  });

  describe("DAILY", () => {
    it("starting Feb 26: crosses month boundary into March", () => {
      const dates = advance(tz(2025, 1, 26), "DAILY", 5);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Feb 26",
        "Feb 27",
        "Feb 28",
        "Mar 1",
        "Mar 2",
        "Mar 3",
      ]);
    });

    it("starting Feb 27 in leap year 2024: Feb has 29 days", () => {
      const dates = advance(tz(2024, 1, 27), "DAILY", 4);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Feb 27", "Feb 28", "Feb 29", "Mar 1", "Mar 2"]);
    });

    it("starting Dec 30: crosses year boundary", () => {
      const dates = advance(tz(2025, 11, 30), "DAILY", 3);
      expect(fmt(dates[0])).toBe("Dec 30");
      expect(fmt(dates[1])).toBe("Dec 31");
      expect(fmt(dates[2])).toBe("Jan 1");
      expect(dates[2].getFullYear()).toBe(2026);
    });
  });

  describe("WEEKLY", () => {
    it("starting Fri Feb 28: every Friday, stays on Friday", () => {
      const dates = advance(tz(2025, 1, 28), "WEEKLY", 4);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Feb 28", "Mar 7", "Mar 14", "Mar 21", "Mar 28"]);
      dates.forEach((d) => expect(d.getDay()).toBe(5));
    });

    it("starting Sun Dec 28: crosses year boundary", () => {
      const dates = advance(tz(2025, 11, 28), "WEEKLY", 2);
      expect(fmt(dates[0])).toBe("Dec 28");
      expect(fmt(dates[1])).toBe("Jan 4");
      expect(dates[1].getFullYear()).toBe(2026);
      expect(fmt(dates[2])).toBe("Jan 11");
    });
  });

  describe("BIWEEKLY", () => {
    it("starting Fri Feb 28: every other Friday", () => {
      const dates = advance(tz(2025, 1, 28), "BIWEEKLY", 4);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Feb 28",
        "Mar 14",
        "Mar 28",
        "Apr 11",
        "Apr 25",
      ]);
      dates.forEach((d) => expect(d.getDay()).toBe(5));
    });

    it("starting Jan 1: 14-day intervals cross month boundaries cleanly", () => {
      const dates = advance(tz(2025, 0, 1), "BIWEEKLY", 3);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 1", "Jan 15", "Jan 29", "Feb 12"]);
    });
  });

  describe("MONTHLY", () => {
    it("starting Jan 15: simple case, always the 15th", () => {
      const dates = advance(tz(2025, 0, 15), "MONTHLY", 5, 15);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Jan 15",
        "Feb 15",
        "Mar 15",
        "Apr 15",
        "May 15",
        "Jun 15",
      ]);
    });

    it("starting Jan 31: clamps in short months, restores in long months", () => {
      const dates = advance(tz(2025, 0, 31), "MONTHLY", 11, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Jan 31",
        "Feb 28",
        "Mar 31",
        "Apr 30",
        "May 31",
        "Jun 30",
        "Jul 31",
        "Aug 31",
        "Sep 30",
        "Oct 31",
        "Nov 30",
        "Dec 31",
      ]);
    });

    it("starting Jan 30: only Feb clamps, all other months have 30+", () => {
      const dates = advance(tz(2025, 0, 30), "MONTHLY", 5, 30);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Jan 30",
        "Feb 28",
        "Mar 30",
        "Apr 30",
        "May 30",
        "Jun 30",
      ]);
    });

    it("starting Jan 29 in leap year: Feb gets 29", () => {
      const dates = advance(tz(2024, 0, 29), "MONTHLY", 3, 29);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 29", "Feb 29", "Mar 29", "Apr 29"]);
    });

    it("starting Jan 29 in non-leap year: Feb clamps to 28", () => {
      const dates = advance(tz(2025, 0, 29), "MONTHLY", 2, 29);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 29", "Feb 28", "Mar 29"]);
    });

    it("starting Feb 28: no anchor means stays at 28 forever", () => {
      const dates = advance(tz(2025, 1, 28), "MONTHLY", 3);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Feb 28", "Mar 28", "Apr 28", "May 28"]);
    });

    it("starting Feb 28 with anchor 28: same result, all 28th", () => {
      const dates = advance(tz(2025, 1, 28), "MONTHLY", 3, 28);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Feb 28", "Mar 28", "Apr 28", "May 28"]);
    });
  });

  describe("EVERY_3_MONTHS", () => {
    it("starting Jan 15: always the 15th, every 3 months", () => {
      const dates = advance(tz(2025, 0, 15), "EVERY_3_MONTHS", 3, 15);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 15", "Apr 15", "Jul 15", "Oct 15"]);
    });

    it("starting Jan 31: clamps Apr(30) and lands correctly", () => {
      const dates = advance(tz(2025, 0, 31), "EVERY_3_MONTHS", 7, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Jan 31",
        "Apr 30",
        "Jul 31",
        "Oct 31",
        "Jan 31",
        "Apr 30",
        "Jul 31",
        "Oct 31",
      ]);
      expect(dates[4].getFullYear()).toBe(2026);
    });

    it("starting Mar 31: Jun(30), Sep(30), Dec(31)", () => {
      const dates = advance(tz(2025, 2, 31), "EVERY_3_MONTHS", 3, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Mar 31", "Jun 30", "Sep 30", "Dec 31"]);
    });

    it("starting Nov 30: Feb clamps, May/Aug/Nov all have 30", () => {
      const dates = advance(tz(2025, 10, 30), "EVERY_3_MONTHS", 4, 30);
      const labels = dates.map(fmt);
      expect(labels).toEqual([
        "Nov 30",
        "Feb 28",
        "May 30",
        "Aug 30",
        "Nov 30",
      ]);
      expect(dates[4].getFullYear()).toBe(2026);
    });
  });

  describe("EVERY_6_MONTHS", () => {
    it("starting Jan 15: Jul 15, Jan 15, Jul 15", () => {
      const dates = advance(tz(2025, 0, 15), "EVERY_6_MONTHS", 3, 15);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 15", "Jul 15", "Jan 15", "Jul 15"]);
      expect(dates[2].getFullYear()).toBe(2026);
    });

    it("starting Jan 31: Jul 31, Jan 31 (no short-month issues)", () => {
      const dates = advance(tz(2025, 0, 31), "EVERY_6_MONTHS", 3, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Jan 31", "Jul 31", "Jan 31", "Jul 31"]);
    });

    it("starting Mar 31: Sep 30 (clamps), Mar 31 (restores)", () => {
      const dates = advance(tz(2025, 2, 31), "EVERY_6_MONTHS", 3, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Mar 31", "Sep 30", "Mar 31", "Sep 30"]);
    });

    it("starting Aug 31: Feb 28 (clamps), Aug 31 (restores)", () => {
      const dates = advance(tz(2025, 7, 31), "EVERY_6_MONTHS", 3, 31);
      const labels = dates.map(fmt);
      expect(labels).toEqual(["Aug 31", "Feb 28", "Aug 31", "Feb 28"]);
    });
  });

  describe("YEARLY", () => {
    it("starting Mar 15: same date every year", () => {
      const dates = advance(tz(2025, 2, 15), "YEARLY", 3, 15);
      const years = dates.map((d) => d.getFullYear());
      expect(years).toEqual([2025, 2026, 2027, 2028]);
      dates.forEach((d) => {
        expect(d.getMonth()).toBe(2);
        expect(d.getDate()).toBe(15);
      });
    });

    it("starting Feb 29 2024 (leap): 28,28,28,29 cycle", () => {
      const dates = advance(tz(2024, 1, 29), "YEARLY", 7, 29);
      const results = dates.map((d) => `${d.getFullYear()} ${fmt(d)}`);
      expect(results).toEqual([
        "2024 Feb 29",
        "2025 Feb 28",
        "2026 Feb 28",
        "2027 Feb 28",
        "2028 Feb 29",
        "2029 Feb 28",
        "2030 Feb 28",
        "2031 Feb 28",
      ]);
    });

    it("starting Dec 31: always Dec 31", () => {
      const dates = advance(tz(2025, 11, 31), "YEARLY", 3, 31);
      dates.forEach((d) => {
        expect(d.getMonth()).toBe(11);
        expect(d.getDate()).toBe(31);
      });
      expect(dates.map((d) => d.getFullYear())).toEqual([
        2025, 2026, 2027, 2028,
      ]);
    });
  });
});
