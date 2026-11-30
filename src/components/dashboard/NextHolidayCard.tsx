import React, { useState } from 'react';
import { Gift, ChevronRight } from 'lucide-react';
import { Holiday } from '../../types';
import { useLang } from '../../context/LanguageContext';
import { nextHoliday, daysUntil, holidayCategory } from '../../utils/holidays';
import { HOLIDAY_STYLE } from '../holidays/YearCalendar';
import { HolidayCalendarModal } from '../holidays/HolidayCalendarModal';

interface Props {
  holidays: Holiday[];
}

/** Employee home: the next public holiday; tap to open the full-year calendar. */
export const NextHolidayCard: React.FC<Props> = ({ holidays }) => {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const next = nextHoliday(holidays);
  const days = next ? daysUntil(next.date) : null;
  const when = days === null ? '' : days === 0 ? t('hol.today') : days === 1 ? t('hol.tomorrow') : t('hol.inDays').replace('{n}', String(days));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full text-left bg-white p-4 md:p-5 rounded-2xl md:rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 active:scale-[0.99] transition-all"
      >
        <div className="w-11 h-11 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Gift size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('hol.next')}</p>
          {next ? (
            <>
              <h3 className="text-lg md:text-xl font-semibold text-slate-900 leading-tight mt-0.5">
                {new Date(`${next.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </h3>
              <p className="text-xs font-semibold text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${HOLIDAY_STYLE[holidayCategory(next)].dot}`} />
                {next.name} · {when}
              </p>
            </>
          ) : (
            <h3 className="text-sm font-semibold text-slate-500 mt-0.5">{t('hol.none')}</h3>
          )}
        </div>
        <span className="flex items-center gap-0.5 text-[10px] font-bold text-primary flex-shrink-0">
          {t('hol.viewCalendar')} <ChevronRight size={14} />
        </span>
      </button>

      {open && (
        <HolidayCalendarModal
          holidays={holidays}
          initialYear={next ? Number(next.date.slice(0, 4)) : new Date().getFullYear()}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default NextHolidayCard;
