import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Holiday } from '../../types';
import { holidayCategory } from '../../utils/holidays';
import { useLang } from '../../context/LanguageContext';
import { YearCalendar, HOLIDAY_STYLE } from './YearCalendar';

interface Props {
  holidays: Holiday[];
  initialYear: number;
  onClose: () => void;
}

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** Read-only full-year holiday calendar for employees. */
export const HolidayCalendarModal: React.FC<Props> = ({ holidays, initialYear, onClose }) => {
  const { t } = useLang();
  const [year, setYear] = useState(initialYear);
  const list = holidays
    .filter(h => h.date?.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div
        className="bg-white w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-sm text-slate-900">{t('hol.calendar')}</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700" aria-label="Close"><X size={20} /></button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          <div className="flex items-center justify-between">
            <button onClick={() => setYear(y => y - 1)} className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100" aria-label="Previous year"><ChevronLeft size={16} /></button>
            <span className="text-lg font-bold text-slate-900">{year}</span>
            <button onClick={() => setYear(y => y + 1)} className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100" aria-label="Next year"><ChevronRight size={16} /></button>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded ${HOLIDAY_STYLE.FIXED.dot}`} />{t('hol.fixed')}</span>
            <span className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded ${HOLIDAY_STYLE.COMPANY.dot}`} />{t('hol.company')}</span>
          </div>

          <YearCalendar year={year} holidays={holidays} />

          <div className="space-y-2 pt-2 border-t border-slate-100">
            {list.length === 0 && <p className="text-xs text-slate-400 text-center py-4">{t('hol.listEmpty')}</p>}
            {list.map(h => (
              <div key={h.id || h.date} className="flex items-center gap-3 py-1.5">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${HOLIDAY_STYLE[holidayCategory(h)].dot}`} />
                <span className="text-xs font-bold text-slate-500 w-28 flex-shrink-0">{fmtDate(h.date)}</span>
                <span className="text-sm font-semibold text-slate-800 truncate">{h.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HolidayCalendarModal;
