import { describe, expect, it } from "vitest";
import {
  isEthiopianLeapYear,
  utcToEthiopianDate,
  utcToRelativeEthiopianDate,
} from "../src/index";

describe("Ethiopian Date Conversion", () => {
  it("converts Enkutatash (New Year) accurately on regular and leap years", () => {
    const res2019 = utcToEthiopianDate(new Date(Date.UTC(2026, 8, 11)));
    expect(res2019).toMatchObject({
      year: 2019,
      month: 1,
      day: 1,
      monthNameEnglish: "Meskerem",
      isLeapYear: true,
    });

    const res2020 = utcToEthiopianDate(new Date(Date.UTC(2027, 8, 12)));
    expect(res2020).toMatchObject({
      year: 2020,
      month: 1,
      day: 1,
      isLeapYear: false,
    });
  });

  it("handles Pagume 5 and leap day Pagume 6 properly", () => {
    expect(isEthiopianLeapYear(2018)).toBe(false);
    expect(isEthiopianLeapYear(2019)).toBe(true);

    const pagume6 = utcToEthiopianDate(new Date(Date.UTC(2027, 8, 11)));
    expect(pagume6).toMatchObject({
      year: 2019,
      month: 13,
      day: 6,
      monthNameEnglish: "Pagume",
    });
  });
});

describe("Input Validation", () => {
  it("throws on invalid dates", () => {
    expect(() => utcToEthiopianDate(new Date("invalid"))).toThrow(TypeError);
  });
});

describe("Relative Ethiopian Date", () => {
  // Sunday, Tahsas 11, 2019 E.C.
  const sunday = "2026-12-20T18:00:00Z";
  // Wednesday, Tahsas 14, 2019 E.C.
  const wednesday = "2026-12-23T18:00:00Z";

  it.each([
    ["same instant", sunday, sunday, "አሁን"],
    ["59 seconds", "2026-12-20T17:59:01Z", sunday, "አሁን"],
    ["1 minute", "2026-12-20T17:59:00Z", sunday, "ከ ደቂቃዎች በፊት"],
    ["just under 1 hour", "2026-12-20T17:00:01Z", sunday, "ከ ደቂቃዎች በፊት"],
    ["1 hour", "2026-12-20T17:00:00Z", sunday, "ከ 1 ሰዓት በፊት"],
    ["just under 12 hours", "2026-12-20T06:00:01Z", sunday, "ከ 11 ሰዓት በፊት"],
    ["hours across midnight", "2026-12-19T23:00:00Z", "2026-12-20T02:00:00Z", "ከ 3 ሰዓት በፊት"],
    ["12 hours, same day", "2026-12-20T06:00:00Z", sunday, "ዛሬ"],
    ["12 hours, previous day", "2026-12-19T20:00:00Z", "2026-12-20T08:00:00Z", "ትናንት"],
    ["start of yesterday", "2026-12-19T00:00:00Z", sunday, "ትናንት"],
    ["yesterday in the previous week", "2026-12-20T12:00:00Z", "2026-12-21T12:00:00Z", "ትናንት"],
    ["Monday of this week", "2026-12-21T00:00:00Z", wednesday, "በዚህ ሳምንት"],
    ["Sunday of last week", "2026-12-20T23:59:59Z", wednesday, "ባለፈዉ ሳምንት"],
    ["Monday of last week", "2026-12-14T00:00:00Z", wednesday, "ባለፈዉ ሳምንት"],
    ["first day of this month", "2026-12-10T12:00:00Z", "2027-01-08T12:00:00Z", "በዚህ ወር"],
    ["last day of the previous month", "2026-12-09T12:00:00Z", "2027-01-08T12:00:00Z", "በዚህ ዓመት"],
    ["first day of this year", "2026-09-11T12:00:00Z", sunday, "በዚህ ዓመት"],
    ["last day of the previous year", "2026-09-10T12:00:00Z", sunday, "ባለፈዉ ዓመት"],
    ["one day short of a year", "2025-12-21T12:00:00Z", sunday, "ባለፈዉ ዓመት"],
    ["exactly one year", "2025-12-20T12:00:00Z", sunday, "ከ 1 ዓመት በፊት"],
    ["several years", "2016-12-20T12:00:00Z", sunday, "ከ 10 ዓመት በፊት"],
  ])("%s", (_name, date, now, expected) => {
    expect(utcToRelativeEthiopianDate(new Date(date), new Date(now))).toBe(expected);
  });

  it("compares with the current time by default", () => {
    expect(utcToRelativeEthiopianDate(new Date())).toBe("አሁን");
  });

  it("allows a minute of clock difference but rejects later dates", () => {
    const now = new Date(sunday);
    expect(utcToRelativeEthiopianDate(new Date("2026-12-20T18:01:00Z"), now)).toBe("አሁን");
    expect(() => utcToRelativeEthiopianDate(new Date("2026-12-20T18:01:01Z"), now)).toThrow(RangeError);
  });

  it("throws on invalid dates", () => {
    expect(() => utcToRelativeEthiopianDate(new Date("invalid"))).toThrow(TypeError);
    expect(() => utcToRelativeEthiopianDate(new Date(sunday), new Date("invalid"))).toThrow(TypeError);
  });
});
