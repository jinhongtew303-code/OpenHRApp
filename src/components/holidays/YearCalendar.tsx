import React from 'react';
import { Holiday } from '../../types';
import { holidayCategory, localIsoDate } from '../../utils/holidays';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Red = fixed by law, blue = one of the company's 6 chosen days. */
export const HOLIDAY_STYLE = {
  FIXED: { cell: 'bg-rose-500 text-white', dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-600 border-rose-100' },
  COMPANY: { cell: 'bg-blue-500 text-white', dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-600 border-blue-100' },
} as const;

interface Props {
  year: number;
  holidays: Holiday[];
  /** When set, every day is tappable (boss: add or edit a holiday on that date). */
  onDayClick?: (date: string, holiday?: Holiday) => void;
}

/** Twelve mini-months for one year with public holidays coloured in. */
export const YearCalendar: React.FC<Props> = ({ year, holidays, onDayClick }) => {
  const byDate = new Map<string, Holiday>();
  holidays.forEach(h => { if (h.date?.startsWith(`${year}-`)) byDate.set(h.date, h); });
  const today = localIsoDate();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-5">
      {MONTHS.map((label, m) => {
        const firstWeekday = new Date(year, m, 1).getDay();
        const daysInMonth = new Date(year, m + 1, 0).getDate();
        const cells: (number | null)[] = [
          ...Array(firstWeekday).fill(null),
          ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ];
        return (
          <div key={label}>
            <p className="text-[11px] font-bold text-slate-700 mb-1.5 px-0.5">{label}</p>
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {WEEKDAYS.map((w, i) => (
                <span key={i} className={`text-[8px] font-bold ${i === 0 ? 'text-rose-300' : 'text-slate-300'}`}>{w}</span>
              ))}
              {cells.map((d, i) => {
                if (d === null) return <span key={i} />;
                const iso = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const h = byDate.get(iso);
                const style = h ? HOLIDAY_STYLE[holidayCategory(h)].cell : (i % 7 === 0 ? 'text-rose-300' : 'text-slate-600');
                const ring = iso === today ? 'ring-1 ring-slate-900' : '';
                const cls = `aspect-square flex items-center justify-center rounded-md text-[10px] font-semibold ${style} ${ring}`;
                return onDayClick ? (
                  <button
                    key={i}
                    type="button"
                    title={h?.name}
                    onClick={() => onDayClick(iso, h)}
                    className={`${cls} ${h ? '' : 'hover:bg-slate-100'}`}
                  >
                    {d}
                  </button>
                ) : (
                  <span key={i} title={h?.name} className={cls}>{d}</span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default YearCalendar;
