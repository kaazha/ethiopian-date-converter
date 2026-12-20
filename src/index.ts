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
export function utcToEthiopianDate(date: Date): EthiopianDate {
  validateUtcDate(date);

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  const jdn =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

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
