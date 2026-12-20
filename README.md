# @kaaz/ethiopian-date-converter

A zero-dependency TypeScript library for converting **UTC dates to the Ethiopian calendar**.

## Features

- **UTC to Ethiopian conversion:** Converts a JavaScript `Date` to an Ethiopian calendar date using the Julian Day Number (JDN) algorithm.
- **Relative dates:** Describes past dates in Amharic, such as `ትናንት` (yesterday).
- **Month names:** Returns month names in both Amharic and English.
- **Leap years:** Handles Ethiopian leap years (5 or 6 days in **Pagume**).
- **Dual package output:** Ships ESM (`index.js`), CommonJS (`index.cjs`), and TypeScript declarations (`index.d.ts`).

---

## Installation

```bash
npm install @kaaz/ethiopian-date-converter
```

---

## Usage

```typescript
import { utcToEthiopianDate } from "@kaaz/ethiopian-date-converter";

console.log(utcToEthiopianDate(new Date("2026-12-20T11:22:00Z")));
/*
{
  year: 2019,
  month: 4,
  day: 11,
  monthNameAmharic: "ታኅሣሥ",
  monthNameEnglish: "Tahsas",
  isLeapYear: true
}
*/
```

The conversion uses the UTC calendar day of the given `Date`, not the local day in Ethiopia (UTC+3).

### Relative dates

```typescript
import { utcToRelativeEthiopianDate } from "@kaaz/ethiopian-date-converter";

const now = new Date("2026-12-20T18:00:00Z"); // optional, defaults to the current time

utcToRelativeEthiopianDate(new Date("2026-12-20T15:00:00Z"), now); // "ከ 3 ሰዓት በፊት"
utcToRelativeEthiopianDate(new Date("2026-12-19T05:00:00Z"), now); // "ትናንት"
```

The first matching row is used:

| Result | Meaning | When |
| :-- | :-- | :-- |
| `አሁን` | Just now | Less than 1 minute ago |
| `ከ ደቂቃዎች በፊት` | Minutes ago | Less than 1 hour ago |
| `ከ 3 ሰዓት በፊት` | 3 hours ago | Less than 12 hours ago |
| `ዛሬ` | Today | Same day |
| `ትናንት` | Yesterday | Previous day |
| `በዚህ ሳምንት` | This week | Same week (Monday to Sunday) |
| `ባለፈዉ ሳምንት` | Last week | Previous week |
| `በዚህ ወር` | This month | Same Ethiopian month |
| `በዚህ ዓመት` | This year | Same Ethiopian year |
| `ባለፈዉ ዓመት` | Last year | Previous Ethiopian year, less than 1 full year ago |
| `ከ 2 ዓመት በፊት` | 2 years ago | At least 1 full year ago |

Days start at midnight UTC. Dates more than a minute in the future throw a `RangeError`.

---

## API Reference

| Export | Signature | Description |
| :-- | :-- | :-- |
| `utcToEthiopianDate` | `(date: Date) => EthiopianDate` | Converts a UTC `Date` to an Ethiopian date. Throws `TypeError` if the date is invalid. |
| `utcToRelativeEthiopianDate` | `(date: Date, now?: Date) => string` | Describes a past UTC `Date` relative to `now` in Amharic. Throws `RangeError` for future dates and `TypeError` for invalid ones. |
| `isEthiopianLeapYear` | `(ethYear: number) => boolean` | Returns `true` if Pagume has 6 days in the given Ethiopian year. |
| `validateUtcDate` | `(date: Date) => void` | Throws `TypeError` if the value is not a valid `Date`. |
| `ETHIOPIAN_MONTHS` | `readonly { amharic, english }[]` | The 13 Ethiopian month names, in order. |

---

## Development

```bash
# Install dependencies
npm install

# Typecheck, run Vitest suite, and build with Vite
npm run prepublishOnly
```

## License

MIT
