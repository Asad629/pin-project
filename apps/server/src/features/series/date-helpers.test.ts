import { TZDate } from "@date-fns/tz";
import { describe, expect, it } from "vitest";

import {
  getAnchorDay,
  isMonthlyAnchored,
  parseISOToLocalMidnight,
  parseISOToMidnight,
  parseTimeString,
  setToEndOfDay,
  setToMidnight,
  setToTime,
} from "./date-helpers";

describe("setToMidnight", () => {
  it("zeroes hours, minutes, seconds, milliseconds", () => {
    const result = setToMidnight(new Date(2025, 5, 15, 14, 30, 45, 123));
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it("preserves year/month/day", () => {
    const result = setToMidnight(new Date(2025, 11, 31, 23, 59, 59, 999));
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(31);
  });

  it("works with TZDate", () => {
    const result = setToMidnight(
      new TZDate(2025, 5, 15, 14, 30, 0, "America/New_York"),
    );
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
  });
});

describe("setToTime", () => {
  it("sets hours and minutes, zeroes seconds/ms", () => {
    const result = setToTime(new Date(2025, 5, 15, 0, 0, 45, 123), 14, 30);
    expect(result.getHours()).toBe(14);
    expect(result.getMinutes()).toBe(30);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it("defaults minutes to 0", () => {
    const result = setToTime(new Date(2025, 5, 15, 0, 30), 9);
    expect(result.getHours()).toBe(9);
    expect(result.getMinutes()).toBe(0);
  });
});

describe("setToEndOfDay", () => {
  it("sets to 23:59:59.999", () => {
    const result = setToEndOfDay(new Date(2025, 5, 15, 0, 0, 0, 0));
    expect(result.getHours()).toBe(23);
    expect(result.getMinutes()).toBe(59);
    expect(result.getSeconds()).toBe(59);
    expect(result.getMilliseconds()).toBe(999);
  });
});

describe("parseISOToMidnight", () => {
  it("returns TZDate at midnight in specified timezone", () => {
    const result = parseISOToMidnight(
      "2025-06-15T14:30:00Z",
      "America/New_York",
    );
    expect(result).toBeInstanceOf(TZDate);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
  });

  it("preserves UTC calendar date (not server-local)", () => {
    const result = parseISOToMidnight(
      "2025-06-15T00:00:00Z",
      "America/New_York",
    );
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });

  it("midnight UTC does not shift the day", () => {
    const result = parseISOToMidnight(
      "2025-06-15T00:00:00Z",
      "America/New_York",
    );
    expect(result.getDate()).toBe(15);
  });

  it("handles DST spring-forward", () => {
    const result = parseISOToMidnight(
      "2025-03-09T12:00:00.000Z",
      "America/New_York",
    );
    expect(result.getHours()).toBe(0);
    expect(result.getDate()).toBe(9);
  });
});

describe("parseISOToLocalMidnight", () => {
  it("returns local midnight preserving UTC calendar date", () => {
    const result = parseISOToLocalMidnight("2025-06-15T00:00:00Z");
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
    expect(result.getHours()).toBe(0);
  });
});

describe("parseTimeString", () => {
  it('parses "09:30"', () => {
    expect(parseTimeString("09:30")).toEqual({ hours: 9, minutes: 30 });
  });

  it('parses "00:00"', () => {
    expect(parseTimeString("00:00")).toEqual({ hours: 0, minutes: 0 });
  });

  it('parses "23:59"', () => {
    expect(parseTimeString("23:59")).toEqual({ hours: 23, minutes: 59 });
  });

  it('throws for malformed "abc"', () => {
    expect(() => parseTimeString("abc")).toThrow("Invalid time format");
  });

  it("throws for empty string", () => {
    expect(() => parseTimeString("")).toThrow("Invalid time format");
  });

  it('throws for out-of-range "25:00"', () => {
    expect(() => parseTimeString("25:00")).toThrow("Time out of range");
  });

  it('throws for out-of-range "12:60"', () => {
    expect(() => parseTimeString("12:60")).toThrow("Time out of range");
  });

  it('throws for single-digit format "9:30"', () => {
    expect(() => parseTimeString("9:30")).toThrow("Invalid time format");
  });
});

describe("isMonthlyAnchored", () => {
  it.each(["MONTHLY", "EVERY_3_MONTHS", "EVERY_6_MONTHS", "YEARLY"] as const)(
    "%s → true",
    (f) => expect(isMonthlyAnchored(f)).toBe(true),
  );

  it.each(["HOURLY", "DAILY", "WEEKLY", "BIWEEKLY"] as const)(
    "%s → false",
    (f) => expect(isMonthlyAnchored(f)).toBe(false),
  );
});

describe("getAnchorDay", () => {
  it("returns day-of-month for MONTHLY in timezone", () => {
    const startDateTime = new TZDate(2025, 0, 31, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "MONTHLY", startDateTime },
      "America/New_York",
    );
    expect(result).toBe(31);
  });

  it("returns day-of-month for EVERY_3_MONTHS", () => {
    const startDateTime = new TZDate(2025, 3, 30, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "EVERY_3_MONTHS", startDateTime },
      "America/New_York",
    );
    expect(result).toBe(30);
  });

  it("returns undefined for DAILY", () => {
    const startDateTime = new TZDate(2025, 0, 31, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "DAILY", startDateTime },
      "America/New_York",
    );
    expect(result).toBeUndefined();
  });

  it("returns undefined for WEEKLY", () => {
    const startDateTime = new TZDate(2025, 0, 31, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "WEEKLY", startDateTime },
      "America/New_York",
    );
    expect(result).toBeUndefined();
  });

  it("returns undefined for BIWEEKLY", () => {
    const startDateTime = new TZDate(2025, 0, 31, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "BIWEEKLY", startDateTime },
      "America/New_York",
    );
    expect(result).toBeUndefined();
  });

  it("returns 29 for Feb 29 leap year start with YEARLY", () => {
    const startDateTime = new TZDate(2024, 1, 29, 0, 0, 0, "America/New_York");
    const result = getAnchorDay(
      { frequency: "YEARLY", startDateTime },
      "America/New_York",
    );
    expect(result).toBe(29);
  });
});
