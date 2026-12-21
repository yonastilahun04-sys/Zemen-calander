import { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import {
  EthDate,
  diffDaysGreg,
  formatEthDate,
  formatGregDate,
  getEvangelist,
  getTodayEth,
  getTodayGreg,
  getWeekdayFromGreg,
  isEthiopianLeapYear,
  toGeezNumber,
} from '../lib/ethiopianCalendar';
import {
  HolidayCategory,
  getHolidaysForEthiopianYear,
} from '../lib/holidays';
import {
  GREGORIAN_MONTHS_AM,
  HOLIDAY_AMHARIC_DESCRIPTIONS,
  HOLIDAY_CATEGORY_LABELS_I18N,
  Language,
  SEASONS_AM_TO_EN_MAP,
  UI_COPY,
  formatCountdownI18n,
} from '../lib/i18n';

interface HolidaysViewProps {
  useGeez: boolean;
  lang: Language;
  remindedHolidayIds: Set<string>;
  onToggleHolidayReminder: (holidayId: string, nameEn: string, nameAm: string) => void;
  onJumpToCalendar: (eth: EthDate) => void;
}

export function HolidaysView({
  useGeez,
  lang,
  remindedHolidayIds,
  onToggleHolidayReminder,
  onJumpToCalendar,
}: HolidaysViewProps) {
  const t = UI_COPY[lang];
  const isAm = lang === 'am';

  const todayEth = useMemo(() => getTodayEth(), []);
  const todayGreg = useMemo(() => getTodayGreg(), []);

  const [ethYear, setEthYear] = useState(todayEth.year);
  const [category, setCategory] = useState<'all' | HolidayCategory>('all');
  const [publicOnly, setPublicOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const filterOptions: Array<{ value: 'all' | HolidayCategory; label: string }> = [
    { value: 'all', label: t.all },
    { value: 'national', label: HOLIDAY_CATEGORY_LABELS_I18N[lang].national },
    { value: 'religious', label: HOLIDAY_CATEGORY_LABELS_I18N[lang].religious },
    { value: 'cultural', label: HOLIDAY_CATEGORY_LABELS_I18N[lang].cultural },
    { value: 'fasting', label: HOLIDAY_CATEGORY_LABELS_I18N[lang].fasting },
  ];

  const allHolidays = useMemo(() => getHolidaysForEthiopianYear(ethYear), [ethYear]);
  const evangelist = getEvangelist(ethYear);
  const isLeap = isEthiopianLeapYear(ethYear);

  const filteredHolidays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allHolidays.filter((h) => {
      if (category !== 'all' && h.category !== category) return false;
      if (publicOnly && !h.isPublicHoliday) return false;
      if (q) {
        const amDesc = HOLIDAY_AMHARIC_DESCRIPTIONS[h.id]?.descriptionAm ?? '';
        const hay = `${h.nameEn} ${h.nameAm} ${h.description} ${amDesc} ${formatEthDate(h.ethDate)} ${formatEthDate(h.ethDate, { amharic: true })} ${formatGregDate(h.gregDate)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allHolidays, category, publicOnly, search]);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 ${isAm ? 'font-ethiopic' : ''}`}>
            {t.holidaysTitle(useGeez ? toGeezNumber(ethYear) : String(ethYear))}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-neutral-600 dark:text-neutral-400">
            <span className="tabular-nums">{ethYear + 7}–{ethYear + 8} {isAm ? 'እ.ኤ.አ' : 'G.C.'}</span>
            <span aria-hidden="true">·</span>
            <span className={isAm ? 'font-ethiopic' : ''}>
              {t.zemene} {isAm ? evangelist.amharic : evangelist.english}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isLeap
                ? SEASONS_AM_TO_EN_MAP[lang].leap(6)
                : SEASONS_AM_TO_EN_MAP[lang].common(5)}
            </span>
          </div>
        </div>

        {/* Year Stepper */}
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setEthYear((y) => y - 1)}
            aria-label={t.prevYear}
            className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setEthYear(todayEth.year)}
            className="h-9 px-3 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-900 dark:text-neutral-100 tabular-nums hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {ethYear} {isAm ? 'ዓ.ም' : 'E.C.'}
          </button>
          <button
            type="button"
            onClick={() => setEthYear((y) => y + 1)}
            aria-label={t.nextYear}
            className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-0.5 p-0.5 bg-neutral-200/70 dark:bg-neutral-800 rounded-lg overflow-x-auto">
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === opt.value
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                } ${isAm ? 'font-ethiopic' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 px-2 py-1.5 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={publicOnly}
              onChange={(e) => setPublicOnly(e.target.checked)}
              className="rounded border-neutral-300 text-[#14532D] focus:ring-[#14532D]"
            />
            {t.publicOnly}
          </label>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
          />
        </div>
      </div>

      {/* Holidays Table */}
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] overflow-hidden">
        <div className="hidden md:grid grid-cols-[minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1.15fr)_110px_130px] gap-4 px-5 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#0D1117]/60 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <span>{t.colHoliday}</span>
          <span>{t.colEthDate}</span>
          <span>{t.colGregDate}</span>
          <span className="text-right">{t.colStatus}</span>
          <span className="text-right">{t.colReminder}</span>
        </div>

        {filteredHolidays.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {t.noMatchingHolidays}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setPublicOnly(false);
                setSearch('');
              }}
              className="mt-3 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {filteredHolidays.map((h) => {
              const daysUntil = diffDaysGreg(todayGreg, h.gregDate);
              const isReminded = remindedHolidayIds.has(h.id);
              const isExpanded = expandedKey === h.key;
              const weekday = getWeekdayFromGreg(h.gregDate);
              const amMeta = HOLIDAY_AMHARIC_DESCRIPTIONS[h.id];

              return (
                <div key={h.key} className="transition-colors hover:bg-neutral-50/70 dark:hover:bg-neutral-800/35">
                  <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1.15fr)_110px_130px] gap-2 md:gap-4 items-center px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => setExpandedKey(isExpanded ? null : h.key)}
                      className="text-left flex items-start gap-2 min-w-0 cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 text-neutral-400 mt-0.5 shrink-0 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          <span className={isAm ? 'font-ethiopic' : ''}>
                            {isAm ? h.nameAm : h.nameEn}
                          </span>
                          <span className="ml-2 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                            {isAm ? h.nameEn.split(' (')[0] : <span className="font-ethiopic">{h.nameAm}</span>}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                          <span>{HOLIDAY_CATEGORY_LABELS_I18N[lang][h.category]}</span>
                          {h.isPublicHoliday && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="text-[#14532D] dark:text-emerald-400 font-medium">{t.publicShort}</span>
                            </>
                          )}
                          {h.isMovable && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{t.movableShort}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="pl-6 md:pl-0 text-sm text-neutral-800 dark:text-neutral-200 tabular-nums">
                      <div>{formatEthDate(h.ethDate, { amharic: isAm, geez: useGeez })}</div>
                      <div className={`text-xs text-neutral-500 dark:text-neutral-400 ${!isAm ? 'font-ethiopic' : ''}`}>
                        {formatEthDate(h.ethDate, { amharic: !isAm, geez: !isAm || useGeez })}
                      </div>
                    </div>

                    <div className="pl-6 md:pl-0 text-sm text-neutral-700 dark:text-neutral-300 tabular-nums">
                      <div>
                        {isAm
                          ? `${GREGORIAN_MONTHS_AM[h.gregDate.month - 1]} ${h.gregDate.day}, ${h.gregDate.year}`
                          : formatGregDate(h.gregDate)}
                      </div>
                      <div className={`text-xs text-neutral-500 dark:text-neutral-400 ${isAm ? 'font-ethiopic' : ''}`}>
                        {isAm ? weekday.amharic : weekday.english}
                      </div>
                    </div>

                    <div className="pl-6 md:pl-0 md:text-right text-xs font-mono tabular-nums">
                      <span
                        className={
                          daysUntil === 0
                            ? 'font-semibold text-[#14532D] dark:text-emerald-400'
                            : daysUntil > 0 && daysUntil <= 14
                            ? 'font-semibold text-[#B45309] dark:text-amber-400'
                            : daysUntil > 0
                            ? 'text-neutral-700 dark:text-neutral-300'
                            : 'text-neutral-400 dark:text-neutral-500'
                        }
                      >
                        {formatCountdownI18n(daysUntil, lang)}
                      </span>
                    </div>

                    <div className="pl-6 md:pl-0 flex md:justify-end items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleHolidayReminder(h.id, h.nameEn, h.nameAm)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          isReminded
                            ? 'bg-[#14532D] border-[#14532D] text-white hover:bg-[#166534]'
                            : 'bg-white dark:bg-[#0D1117] border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#14532D]/50'
                        }`}
                      >
                        {isReminded ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                        {isReminded ? t.reminded : t.remind}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-4 pt-1 pl-11 border-t border-neutral-100/80 dark:border-neutral-800/70 bg-neutral-50/40 dark:bg-[#0D1117]/30 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="max-w-2xl space-y-1">
                        <p className={`text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 ${isAm ? 'font-ethiopic' : ''}`}>
                          {isAm && amMeta?.descriptionAm ? amMeta.descriptionAm : h.description}
                        </p>
                        {(h.traditionNote || amMeta?.traditionNoteAm) && (
                          <p className={`text-xs text-neutral-500 dark:text-neutral-400 ${isAm ? 'font-ethiopic' : ''}`}>
                            {t.notePrefix} {isAm && amMeta?.traditionNoteAm ? amMeta.traditionNoteAm : h.traditionNote}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToCalendar(h.ethDate)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {t.viewInCalendar}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
