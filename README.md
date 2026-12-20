# @kaaz/ethiopian-date-converter

A zero-dependency TypeScript library for converting **UTC dates to the Ethiopian calendar**.

## Features

- **UTC to Ethiopian conversion:** Converts a JavaScript `Date` to an Ethiopian calendar date using the Julian Day Number (JDN) algorithm.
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

---

## API Reference

| Export | Signature | Description |
| :-- | :-- | :-- |
| `utcToEthiopianDate` | `(date: Date) => EthiopianDate` | Converts a UTC `Date` to an Ethiopian date. Throws `TypeError` if the date is invalid. |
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
