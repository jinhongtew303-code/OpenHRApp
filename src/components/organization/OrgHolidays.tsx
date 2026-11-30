
import React, { useState } from 'react';
import { Calendar, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Holiday } from '../../types';
import { YearCalendar, HOLIDAY_STYLE } from '../holidays/YearCalendar';
import {
  holidayCategory, compulsoryNationalHolidays, FIXED_HOLIDAYS_PER_YEAR, COMPANY_HOLIDAYS_PER_YEAR,
} from '../../utils/holidays';

interface Props {
  holidays: Holiday[];
  /** Open the add form, optionally pre-filled with a date tapped on the calendar. */
  onAdd: (date?: string) => void;
  /** Index into `holidays` (the unsorted array). */
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  /** Append several holidays at once (the compulsory quick-add). */
  onAddMany: (list: Holiday[]) => void;
}

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/**
 * Boss's public-holiday setup: a full-year calendar plus the list for that
 * year. Tap a blank day to add a holiday there, tap a coloured day to edit it.
 * Red = one of the 5 days fixed by law, blue = one of the 6 the company picks.
 */
export const OrgHolidays: React.FC<Props> = ({ holidays, onAdd, onEdit, onDelete, onAddMany }) => {
  const [year, setYear] = useState(new Date().getFullYear());

  // Keep each row's index in the original array so edit/delete hit the right one.
  const rows = holidays
    .map((h, index) => ({ h, index }))
    .filter(r => r.h.date?.startsWith(`${year}-`))
    .sort((a, b) => a.h.date.localeCompare(b.h.date));

  const fixedCount = rows.filter(r => holidayCategory(r.h) === 'FIXED').length;
  const companyCount = rows.filter(r => holidayCategory(r.h) === 'COMPANY').length;

  const missingNational = compulsoryNationalHolidays(year)
    .filter(c => !holidays.some(h => h.date === c.date));

  const handleDayClick = (date: string, holiday?: Holiday) => {
    if (holiday) onEdit(holidays.indexOf(holiday));
    else onAdd(date);
  };

  const counter = (label: string, n: number, max: number, dot: string) => (
    <div className="flex-1 p-3 bg-slate-50 rounded-xl border border-slate-100">
      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <span className={`w-2.5 h-2.5 rounded ${dot}`} />{label}
      </div>
      <p className={`text-xl font-bold mt-1 ${n > max ? 'text-amber-600' : 'text-slate-900'}`}>
        {n}<span className="text-sm text-slate-400"> / {max}</span>
      </p>
    </div>
  );

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden animate-in zoom-in duration-500">
      <div className="p-6 bg-primary text-white flex justify-between items-center">
        <div className="flex items-center gap-3"><Calendar size={20} /><h3 className="text-sm font-semibold uppercase tracking-wider">Public Holidays</h3></div>
        <button onClick={() => onAdd()} className="p-2 bg-white/10 rounded-lg hover:bg-white/20" aria-label="Add holiday"><Plus size={18} /></button>
      </div>

      <div className="p-5 md:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <button onClick={() => setYear(y => y - 1)} className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100" aria-label="Previous year"><ChevronLeft size={16} /></button>
          <span className="text-lg font-bold text-slate-900">{year}</span>
          <button onClick={() => setYear(y => y + 1)} className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100" aria-label="Next year"><ChevronRight size={16} /></button>
        </div>

        <div className="flex gap-3">
          {counter('Fixed by law', fixedCount, FIXED_HOLIDAYS_PER_YEAR, HOLIDAY_STYLE.FIXED.dot)}
          {counter('Company-chosen', companyCount, COMPANY_HOLIDAYS_PER_YEAR, HOLIDAY_STYLE.COMPANY.dot)}
        </div>
        <p className="text-[11px] text-slate-500 leading-snug">
          Employment Act: 11 paid public holidays a year. 5 are fixed (Labour Day, Agong's Birthday, National Day,
          Malaysia Day and your state Ruler's Birthday or Federal Territory Day); the company picks the other 6.
          Tap an empty day to add a holiday, tap a coloured day to change it.
        </p>

        {missingNational.length > 0 && (
          <button
            onClick={() => onAddMany(missingNational)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-rose-100 bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100 transition-colors"
          >
            <Sparkles size={14} /> Add the {missingNational.length} national fixed holiday{missingNational.length > 1 ? 's' : ''} for {year}
          </button>
        )}

        <YearCalendar year={year} holidays={holidays} onDayClick={handleDayClick} />

        <div className="space-y-2 pt-3 border-t border-slate-100">
          {rows.length === 0 && <p className="text-center text-slate-400 py-6 font-bold uppercase text-xs">No holidays set for {year}.</p>}
          {rows.map(({ h, index }) => {
            const cat = holidayCategory(h);
            return (
              <div key={h.id || index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${HOLIDAY_STYLE[cat].dot}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{h.name}</p>
                  <p className="text-[11px] font-semibold text-slate-500">{fmtDate(h.date)}</p>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border flex-shrink-0 ${HOLIDAY_STYLE[cat].badge}`}>
                  {cat === 'FIXED' ? 'FIXED' : 'COMPANY'}
                </span>
                <button onClick={() => onEdit(index)} className="p-1.5 text-slate-400 hover:text-primary" aria-label="Edit"><Pencil size={14} /></button>
                <button onClick={() => onDelete(index)} className="p-1.5 text-slate-400 hover:text-rose-500" aria-label="Delete"><Trash2 size={14} /></button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
