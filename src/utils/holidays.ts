import { Holiday } from '../types';

/** Malaysian Employment Act s.60D: 5 compulsory + 6 company-chosen = 11 a year. */
export const FIXED_HOLIDAYS_PER_YEAR = 5;
export const COMPANY_HOLIDAYS_PER_YEAR = 6;

export const holidayCategory = (h: Holiday): 'FIXED' | 'COMPANY' => h.category ?? 'FIXED';

/** Local-time YYYY-MM-DD (not UTC, so Malaysia mornings stay on the right day). */
export const localIsoDate = (d: Date = new Date()): string => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** First Monday of June — the Agong's official birthday. */
const firstMondayOfJune = (year: number): string => {
  const d = new Date(year, 5, 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  return localIsoDate(d);
};

/**
 * The 4 compulsory holidays that are the same in every state. The 5th
 * (the state Ruler's birthday, or Federal Territory Day) depends on the
 * state, so the boss adds that one by hand.
 */
export const compulsoryNationalHolidays = (year: number): Holiday[] => [
  { date: `${year}-05-01`, name: 'Labour Day' },
  { date: firstMondayOfJune(year), name: "Agong's Birthday" },
  { date: `${year}-08-31`, name: 'National Day (Merdeka)' },
  { date: `${year}-09-16`, name: 'Malaysia Day' },
].map((h, i) => ({
  id: `h-fixed-${year}-${i}`,
  date: h.date,
  name: h.name,
  isGovernment: true,
  type: 'NATIONAL' as const,
  category: 'FIXED' as const,
}));

/** Earliest holiday on or after today, or null. */
export const nextHoliday = (holidays: Holiday[], today = localIsoDate()): Holiday | null =>
  [...holidays]
    .filter(h => h.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;

/** Whole days from today until an ISO date (0 = today). */
export const daysUntil = (iso: string, today = localIsoDate()): number => {
  const [y1, m1, d1] = today.split('-').map(Number);
  const [y2, m2, d2] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
};
