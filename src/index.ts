export interface EthiopianDate {
  year: number;
  month: number; // 1 to 13
  day: number;   // 1 to 30 (1 to 5 or 6 in Pagume)
  monthNameAmharic: string;
  monthNameEnglish: string;
  isLeapYear: boolean;
}

export const ETHIOPIAN_MONTHS = [
  { amharic: "መስከረም", english: "Meskerem" },
  { amharic: "ጥቅምት", english: "Tikimt" },
  { amharic: "ኅዳር", english: "Hidar" },
  { amharic: "ታኅሣሥ", english: "Tahsas" },
  { amharic: "ጥር", english: "Tir" },
  { amharic: "የካቲት", english: "Yekatit" },
  { amharic: "መጋቢት", english: "Megabit" },
  { amharic: "ሚያዝያ", english: "Miazia" },
  { amharic: "ግንቦት", english: "Ginbot" },
  { amharic: "ሰኔ", english: "Sene" },
  { amharic: "ሐምሌ", english: "Hamle" },
  { amharic: "ነሐሴ", english: "Nehase" },
  { amharic: "ጳጉሜን", english: "Pagume" },
] as const;

const JD_EPOCH_OFFSET_AMETE_MIHRET = 1723856;

// ==========================================
// 1. Leap Year & Input Validation
// ==========================================

export function isEthiopianLeapYear(ethYear: number): boolean {
  return ((ethYear % 4) + 4) % 4 === 3;
}

export function validateUtcDate(date: Date): void {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("Invalid JavaScript Date object provided.");
  }
}

// ==========================================
// 2. UTC to Ethiopian Conversion
// ==========================================
/** Julian Day Number of the UTC calendar day of `date`. */
function toJulianDayNumber(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function utcToEthiopianDate(date: Date): EthiopianDate {
  validateUtcDate(date);

  const jdn = toJulianDayNumber(date);

  const r = (jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);

  const ethYear =
    4 * Math.floor((jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);

  const ethMonth = Math.floor(n / 30) + 1;
  const ethDay = (n % 30) + 1;
  const monthInfo = ETHIOPIAN_MONTHS[ethMonth - 1];

  return {
    year: ethYear,
    month: ethMonth,
    day: ethDay,
    monthNameAmharic: monthInfo.amharic,
    monthNameEnglish: monthInfo.english,
    isLeapYear: isEthiopianLeapYear(ethYear),
  };
}

// ==========================================
// 3. Relative Ethiopian Date/Time
// ==========================================
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const MAX_RELATIVE_HOURS = 12;

/**
 * Describes a past UTC date relative to `now`, in Amharic.
 *
 * Days, weeks (Monday to Sunday), months and years are calendar periods, based
 * on the UTC day. Months and years are those of the Ethiopian calendar.
 *
 * Dates up to a minute in the future count as "just now", to allow for small
 * clock differences. Later dates throw a `RangeError`.
 */
export function utcToRelativeEthiopianDate(date: Date, now: Date = new Date()): string {
  validateUtcDate(date);
  validateUtcDate(now);

  const elapsedMs = now.getTime() - date.getTime();
  if (elapsedMs < -MINUTE_MS) {
    throw new RangeError("Date must not be in the future.");
  }

  if (elapsedMs < MINUTE_MS) return "አሁን"; // Just now
  if (elapsedMs < HOUR_MS) return "ከ ደቂቃዎች በፊት"; // Minutes ago
  if (elapsedMs < MAX_RELATIVE_HOURS * HOUR_MS) {
    return `ከ ${Math.floor(elapsedMs / HOUR_MS)} ሰዓት በፊት`; // N hours ago
  }

  const dateJdn = toJulianDayNumber(date);
  const nowJdn = toJulianDayNumber(now);
  if (dateJdn === nowJdn) return "ዛሬ"; // Today
  if (dateJdn === nowJdn - 1) return "ትናንት"; // Yesterday

  // Julian Day 0 was a Monday, so each block of 7 days is a Monday-Sunday week.
  const weeksAgo = Math.floor(nowJdn / 7) - Math.floor(dateJdn / 7);
  if (weeksAgo === 0) return "በዚህ ሳምንት"; // This week
  if (weeksAgo === 1) return "ባለፈዉ ሳምንት"; // Last week

  const then = utcToEthiopianDate(date);
  const today = utcToEthiopianDate(now);
  if (then.year === today.year) {
    return then.month === today.month
      ? "በዚህ ወር" // This month
      : "በዚህ ዓመት"; // This year
  }

  const anniversaryReached =
    today.month > then.month || (today.month === then.month && today.day >= then.day);
  const fullYears = today.year - then.year - (anniversaryReached ? 0 : 1);

  return fullYears === 0
    ? "ባለፈዉ ዓመት" // Last year
    : `ከ ${fullYears} ዓመት በፊት`; // N years ago
}
