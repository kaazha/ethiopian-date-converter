import { describe, expect, it } from "vitest";
import { isEthiopianLeapYear, utcToEthiopianDate } from "../src/index";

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
