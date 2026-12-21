import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Copy,
  History,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  ETHIOPIAN_MONTHS,
  EthDate,
  GREGORIAN_MONTHS,
  GregDate,
  clampEthDate,
  diffDaysGreg,
  ethiopianToGregorian,
  formatEthDate,
  formatGregDate,
  fromEthiopianTime,
  getEthDayOfYear,
  getEthiopianDaysInMonth,
  getEvangelist,
  getGregDayOfYear,
  getGregorianDaysInMonth,
  getTodayEth,
  getTodayGreg,
  getWeekdayFromGreg,
  gregorianToEthiopian,
  isEthiopianLeapYear,
  isGregorianLeapYear,
  parseISODate,
  toEthiopianTime,
  toGeezNumber,
  toISODate,
} from '../lib/ethiopianCalendar';
import {
  getHolidaysForEthiopianYear,
  getHolidaysOnDate,
  getUpcomingHolidays,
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
import { ConversionHistoryItem } from '../lib/reminders';

interface ConverterViewProps {
  selectedEth: EthDate;
  onSelectEth: (eth: EthDate, direction?: 'eth-to-greg' | 'greg-to-eth') => void;
  useGeez: boolean;
  lang: Language;
  history: ConversionHistoryItem[];
  onSaveToHistory: (eth: EthDate, greg: GregDate, direction: 'eth-to-greg' | 'greg-to-eth') => void;
  onClearHistory: () => void;
  onOpenCalendarForDate: (eth: EthDate) => void;
  onOpenAddReminderForDate: (eth: EthDate, defaultTitle?: string, holidayId?: string) => void;
  remindedHolidayIds: Set<string>;
}

export function ConverterView({
  selectedEth,
  onSelectEth,
  useGeez,
  lang,
  history,
  onSaveToHistory,
  onClearHistory,
  onOpenCalendarForDate,
  onOpenAddReminderForDate,
  remindedHolidayIds,
}: ConverterViewProps) {
  const t = UI_COPY[lang];
  const isAm = lang === 'am';

  const [activeSide, setActiveSide] = useState<'eth' | 'greg'>('eth');
  const [copiedKey, setCopiedKey] = useState<'eth' | 'greg' | null>(null);
  const [ethYearInput, setEthYearInput] = useState(String(selectedEth.year));
  const [gregYearInput, setGregYearInput] = useState(String(ethiopianToGregorian(selectedEth).year));

  // Ethiopian clock state
  const [clockMode, setClockMode] = useState<'live' | 'convert'>('live');
  const [now, setNow] = useState(() => new Date());
  const [manual24Time, setManual24Time] = useState('09:30');
  const [manualEthHour, setManualEthHour] = useState(3);
  const [manualEthMin, setManualEthMin] = useState(30);
  const [manualEthNight, setManualEthNight] = useState(false);

  useEffect(() => {
    setEthYearInput(String(selectedEth.year));
  }, [selectedEth.year]);

  useEffect(() => {
    if (clockMode !== 'live') return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [clockMode]);

  const selectedGreg = useMemo(() => ethiopianToGregorian(selectedEth), [selectedEth]);

  useEffect(() => {
    setGregYearInput(String(selectedGreg.year));
  }, [selectedGreg.year]);

  const weekday = useMemo(() => getWeekdayFromGreg(selectedGreg), [selectedGreg]);
  const todayGreg = useMemo(() => getTodayGreg(), []);
  const offsetFromToday = useMemo(() => diffDaysGreg(todayGreg, selectedGreg), [todayGreg, selectedGreg]);

  const ethMonthMeta = ETHIOPIAN_MONTHS[selectedEth.month - 1];
  const ethDaysInMonth = getEthiopianDaysInMonth(selectedEth.year, selectedEth.month);
  const ethLeap = isEthiopianLeapYear(selectedEth.year);
  const gregLeap = isGregorianLeapYear(selectedGreg.year);
  const evangelist = getEvangelist(selectedEth.year);

  const holidaysOnSelected = useMemo(() => getHolidaysOnDate(selectedEth), [selectedEth]);
  const upcomingHolidays = useMemo(() => getUpcomingHolidays(todayGreg, 5), [todayGreg]);
  const nextMajorHoliday = upcomingHolidays.find((h) => h.isPublicHoliday) ?? upcomingHolidays[0];

  const quickPresets = useMemo(() => {
    const yearHolidays = getHolidaysForEthiopianYear(getTodayEth().year);
    const wanted = ['enkutatash', 'meskel', 'genna', 'timkat', 'adwa', 'fasika'];
    return wanted
      .map((id) => yearHolidays.find((h) => h.id === id))
      .filter((h): h is NonNullable<typeof h> => Boolean(h));
  }, []);

  const handleEthChange = (next: Partial<EthDate>) => {
    const clamped = clampEthDate({ ...selectedEth, ...next });
    setActiveSide('eth');
    onSelectEth(clamped, 'eth-to-greg');
  };

  const handleEthYearBlur = () => {
    const parsed = parseInt(ethYearInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 9999) {
      handleEthChange({ year: parsed });
    } else {
      setEthYearInput(String(selectedEth.year));
    }
  };

  const handleGregChange = (next: Partial<GregDate>) => {
    const year = Math.max(1, Math.min(9999, next.year ?? selectedGreg.year));
    const month = Math.max(1, Math.min(12, next.month ?? selectedGreg.month));
    const maxDay = getGregorianDaysInMonth(year, month);
    const day = Math.max(1, Math.min(maxDay, next.day ?? selectedGreg.day));
    setActiveSide('greg');
    onSelectEth(gregorianToEthiopian({ year, month, day }), 'greg-to-eth');
  };

  const handleGregYearBlur = () => {
    const parsed = parseInt(gregYearInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 9999) {
      handleGregChange({ year: parsed });
    } else {
      setGregYearInput(String(selectedGreg.year));
    }
  };

  const handleGregISOInput = (iso: string) => {
    const parsed = parseISODate(iso);
    if (!parsed) return;
    setActiveSide('greg');
    onSelectEth(gregorianToEthiopian(parsed), 'greg-to-eth');
  };

  const handleToday = () => {
    onSelectEth(getTodayEth(), activeSide === 'eth' ? 'eth-to-greg' : 'greg-to-eth');
  };

  const handleCopy = async (side: 'eth' | 'greg') => {
    const text =
      side === 'eth'
        ? `${formatEthDate(selectedEth, { geez: useGeez, includeSuffix: true })} (${formatEthDate(selectedEth, { amharic: true, geez: useGeez, includeSuffix: true })})`
        : `${weekday.english}, ${formatGregDate(selectedGreg)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(side);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard API unavailable in restricted frames
    }
  };

  const handleSwapFocus = () => {
    setActiveSide((prev) => (prev === 'eth' ? 'greg' : 'eth'));
  };

  const liveEthTime = useMemo(
    () => toEthiopianTime(now.getHours(), now.getMinutes(), now.getSeconds()),
    [now]
  );
  const liveGregFormatted = useMemo(() => {
    return now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  }, [now]);

  const handleManual24Change = (val: string) => {
    setManual24Time(val);
    const [hh, mm] = val.split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return;
    const ethT = toEthiopianTime(hh, mm);
    setManualEthHour(ethT.hour);
    setManualEthMin(mm);
    setManualEthNight(hh >= 18 || hh < 6);
  };

  const handleManualEthChange = (hour: number, min: number, isNight: boolean) => {
    setManualEthHour(hour);
    setManualEthMin(min);
    setManualEthNight(isNight);
    const std = fromEthiopianTime(hour, min, isNight);
    setManual24Time(`${String(std.hour24).padStart(2, '0')}:${String(std.minute).padStart(2, '0')}`);
  };

  const manualStdParsed = manual24Time.split(':').map(Number);
  const manualEthPreview = toEthiopianTime(
    Number.isNaN(manualStdParsed[0]) ? 9 : manualStdParsed[0],
    Number.isNaN(manualStdParsed[1]) ? 30 : manualStdParsed[1]
  );

  const primaryGregMonthList = isAm ? GREGORIAN_MONTHS_AM : GREGORIAN_MONTHS;
  const displayGregDate = (g: GregDate) =>
    isAm ? `${GREGORIAN_MONTHS_AM[g.month - 1]} ${g.day}, ${g.year}` : formatGregDate(g);

  return (
    <div className="space-y-6">
      {/* Intro Heading + Quick Action Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 text-balance ${isAm ? 'font-ethiopic' : ''}`}>
            {t.converterTitle}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {t.converterSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToday}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.jumpToToday}
          </button>
          <button
            type="button"
            onClick={() => onSaveToHistory(selectedEth, selectedGreg, activeSide === 'eth' ? 'eth-to-greg' : 'greg-to-eth')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {t.saveDate}
          </button>
        </div>
      </div>

      {/* Main Two-Column Converter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-stretch">
        {/* Ethiopian Side */}
        <section
          className={`flex flex-col justify-between rounded-xl border p-5 sm:p-6 transition-colors ${
            activeSide === 'eth'
              ? 'bg-white dark:bg-[#161B22] border-[#14532D]/40 dark:border-emerald-600/50'
              : 'bg-white dark:bg-[#161B22] border-neutral-200 dark:border-neutral-800'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <span className="text-neutral-900 dark:text-neutral-100 font-semibold">{t.ethiopianCalendar}</span>
                <span aria-hidden="true">·</span>
                <span className="font-ethiopic">{t.ethiopianCalendarSub}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('eth')}
                className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={t.copy}
              >
                {copiedKey === 'eth' ? <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'eth' ? t.copied : t.copy}
              </button>
            </div>

            {/* Large Output Readout */}
            <div className="mt-5">
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                <span className={isAm ? 'font-ethiopic' : ''}>{isAm ? weekday.amharic : weekday.english}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className={isAm ? 'font-ethiopic' : ''}>{isAm ? ethMonthMeta.seasonAm : ethMonthMeta.seasonEn}</span>
              </div>
              <div className={`mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 tabular-nums ${isAm ? 'font-ethiopic' : ''}`}>
                {isAm ? ethMonthMeta.amharic : ethMonthMeta.english}{' '}
                {useGeez ? toGeezNumber(selectedEth.day) : selectedEth.day},{' '}
                {useGeez ? toGeezNumber(selectedEth.year) : selectedEth.year}
                <span className="ml-2 text-base font-normal text-neutral-500 dark:text-neutral-400">
                  {isAm ? 'ዓ.ም' : 'E.C.'}
                </span>
              </div>
              {isAm ? (
                <div className="mt-1 text-sm text-[#14532D] dark:text-emerald-400 font-medium tabular-nums">
                  {formatEthDate(selectedEth, { amharic: false, geez: useGeez, includeSuffix: true })}
                </div>
              ) : (
                <div className="mt-1 font-ethiopic text-lg text-[#14532D] dark:text-emerald-400 font-medium tabular-nums">
                  {formatEthDate(selectedEth, { amharic: true, geez: true, includeSuffix: true })}
                </div>
              )}
            </div>

            {/* Selectors */}
            <div className="mt-6 grid grid-cols-12 gap-3">
              <div className="col-span-6">
                <label
                  htmlFor="eth-month"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.month13}
                </label>
                <select
                  id="eth-month"
                  value={selectedEth.month}
                  onChange={(e) => handleEthChange({ month: Number(e.target.value) })}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 focus:border-[#14532D] dark:focus:border-emerald-500"
                >
                  {ETHIOPIAN_MONTHS.map((m) => (
                    <option key={m.number} value={m.number}>
                      {isAm ? `${m.number}. ${m.amharic} (${m.english})` : `${m.number}. ${m.english} (${m.amharic})`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-3">
                <label
                  htmlFor="eth-day"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.day} (1–{ethDaysInMonth})
                </label>
                <select
                  id="eth-day"
                  value={selectedEth.day}
                  onChange={(e) => handleEthChange({ day: Number(e.target.value) })}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                >
                  {Array.from({ length: ethDaysInMonth }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {useGeez ? toGeezNumber(d) : d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-3">
                <label
                  htmlFor="eth-year"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.year}
                </label>
                <input
                  id="eth-year"
                  type="number"
                  min={1}
                  max={9999}
                  value={ethYearInput}
                  onChange={(e) => {
                    setEthYearInput(e.target.value);
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val >= 1 && val <= 9999 && e.target.value.length >= 3) {
                      handleEthChange({ year: val });
                    }
                  }}
                  onBlur={handleEthYearBlur}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
              <span>{t.dayOfYear(getEthDayOfYear(selectedEth), ethLeap ? 366 : 365)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {ethLeap
                  ? SEASONS_AM_TO_EN_MAP[lang].leap(6)
                  : SEASONS_AM_TO_EN_MAP[lang].common(5)}
              </span>
              <span aria-hidden="true">·</span>
              <span className={isAm ? 'font-ethiopic' : ''}>
                {t.zemene} {isAm ? evangelist.amharic : evangelist.english.split(' ')[0]}
              </span>
            </div>
          </div>
        </section>

        {/* Center Swap Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwapFocus}
            title={t.switchSide}
            aria-label={t.switchSide}
            className="w-10 h-10 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-300 hover:text-[#14532D] dark:hover:text-emerald-400 hover:border-[#14532D]/40 transition-colors flex items-center justify-center cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 rotate-90 lg:rotate-0" />
          </button>
        </div>

        {/* Gregorian Side */}
        <section
          className={`flex flex-col justify-between rounded-xl border p-5 sm:p-6 transition-colors ${
            activeSide === 'greg'
              ? 'bg-white dark:bg-[#161B22] border-[#14532D]/40 dark:border-emerald-600/50'
              : 'bg-white dark:bg-[#161B22] border-neutral-200 dark:border-neutral-800'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <span className="text-neutral-900 dark:text-neutral-100 font-semibold">{t.gregorianCalendar}</span>
                <span aria-hidden="true">·</span>
                <span>{t.gregorianCalendarSub}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('greg')}
                className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={t.copy}
              >
                {copiedKey === 'greg' ? <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'greg' ? t.copied : t.copy}
              </button>
            </div>

            {/* Large Output Readout */}
            <div className="mt-5">
              <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                <span className={isAm ? 'font-ethiopic' : ''}>{isAm ? weekday.amharic : weekday.english}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono">{toISODate(selectedGreg)}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{formatCountdownI18n(offsetFromToday, lang)}</span>
              </div>
              <div className={`mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 tabular-nums ${isAm ? 'font-ethiopic' : ''}`}>
                {displayGregDate(selectedGreg)}
                <span className="ml-2 text-base font-normal text-neutral-500 dark:text-neutral-400">
                  {isAm ? 'እ.ኤ.አ' : 'G.C.'}
                </span>
              </div>
              <div className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 tabular-nums">
                {t.yearGap(selectedGreg.year - selectedEth.year)}
              </div>
            </div>

            {/* Selectors */}
            <div className="mt-6 grid grid-cols-12 gap-3">
              <div className="col-span-6">
                <label
                  htmlFor="greg-month"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.month}
                </label>
                <select
                  id="greg-month"
                  value={selectedGreg.month}
                  onChange={(e) => handleGregChange({ month: Number(e.target.value) })}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100"
                >
                  {primaryGregMonthList.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {i + 1}. {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-3">
                <label
                  htmlFor="greg-day"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.day}
                </label>
                <select
                  id="greg-day"
                  value={selectedGreg.day}
                  onChange={(e) => handleGregChange({ day: Number(e.target.value) })}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                >
                  {Array.from(
                    { length: getGregorianDaysInMonth(selectedGreg.year, selectedGreg.month) },
                    (_, i) => i + 1
                  ).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-3">
                <label
                  htmlFor="greg-year"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.year}
                </label>
                <input
                  id="greg-year"
                  type="number"
                  min={1}
                  max={9999}
                  value={gregYearInput}
                  onChange={(e) => {
                    setGregYearInput(e.target.value);
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val >= 1 && val <= 9999 && e.target.value.length >= 4) {
                      handleGregChange({ year: val });
                    }
                  }}
                  onBlur={handleGregYearBlur}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-2 tabular-nums">
              <span>{t.dayOfYear(getGregDayOfYear(selectedGreg), gregLeap ? 366 : 365)}</span>
              <span aria-hidden="true">·</span>
              <span>{gregLeap ? t.leapYearGreg : t.commonYearGreg}</span>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="sr-only">{t.month}</span>
              <input
                type="date"
                value={toISODate(selectedGreg)}
                onChange={(e) => handleGregISOInput(e.target.value)}
                className="text-xs px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-700 dark:text-neutral-300 tabular-nums cursor-pointer"
              />
            </label>
          </div>
        </section>
      </div>

      {/* Selected Date Actions + Holiday Context */}
      {holidaysOnSelected.length > 0 && (
        <section className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              {holidaysOnSelected.map((h) => {
                const amDesc = HOLIDAY_AMHARIC_DESCRIPTIONS[h.id]?.descriptionAm;
                return (
                  <div key={h.key}>
                    <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                      <span>{HOLIDAY_CATEGORY_LABELS_I18N[lang][h.category]}</span>
                      {h.isPublicHoliday && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{t.publicHoliday}</span>
                        </>
                      )}
                      {h.isMovable && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{t.movableDate}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-0.5 font-display text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                      <span className={isAm ? 'font-ethiopic' : ''}>{isAm ? h.nameAm : h.nameEn}</span>
                      <span className="ml-2 text-base font-normal text-neutral-600 dark:text-neutral-300">
                        {isAm ? h.nameEn.split(' (')[0] : <span className="font-ethiopic">{h.nameAm}</span>}
                      </span>
                    </h2>
                    <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300 max-w-3xl">
                      {isAm && amDesc ? amDesc : h.description}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenCalendarForDate(selectedEth)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                {t.viewInCalendar}
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenAddReminderForDate(
                    selectedEth,
                    holidaysOnSelected[0].nameEn,
                    holidaysOnSelected[0].id
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {remindedHolidayIds.has(holidaysOnSelected[0].id) ? t.reminderSet : t.setReminder}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Quick Holiday Jumps Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mr-1">
          {t.quickJump}
        </span>
        {quickPresets.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => onSelectEth(preset.ethDate, 'eth-to-greg')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] text-neutral-700 dark:text-neutral-300 hover:border-[#14532D]/50 hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${isAm ? 'font-ethiopic' : ''}`}
          >
            {isAm ? preset.nameAm : preset.nameEn.split(' (')[0]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onOpenCalendarForDate(selectedEth)}
          className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5" />
          {t.openInGrid(isAm ? ethMonthMeta.amharic : ethMonthMeta.english)}
        </button>
      </div>

      {/* Ethiopian Clock & Upcoming Holiday Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Ethiopian Time Converter */}
        <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {t.ethTimeConverter}
              </h2>
            </div>
            <div className="inline-flex items-center gap-0.5 p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              <button
                type="button"
                onClick={() => setClockMode('live')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  clockMode === 'live'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {t.live}
              </button>
              <button
                type="button"
                onClick={() => setClockMode('convert')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  clockMode === 'convert'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {t.convert}
              </button>
            </div>
          </div>

          {clockMode === 'live' ? (
            <div className="mt-4 grid grid-cols-2 gap-4 items-center">
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {t.ethClockLocal}
                </div>
                <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-neutral-50 tabular-nums">
                  {liveEthTime.formattedWithSeconds}
                </div>
                <div className="mt-0.5 text-xs text-[#14532D] dark:text-emerald-400 font-medium">
                  {isAm ? (
                    <span className="font-ethiopic">{liveEthTime.periodAm}</span>
                  ) : (
                    <>
                      {liveEthTime.periodEn}
                      <span className="ml-1.5 font-ethiopic">{liveEthTime.periodAm}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="pl-4 border-l border-neutral-100 dark:border-neutral-800">
                <div className="text-xs text-neutral-500 dark:text-neutral-400">{t.stdClock12}</div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-medium text-neutral-700 dark:text-neutral-300 tabular-nums">
                  {liveGregFormatted}
                </div>
                <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {t.dayStarts6am}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label
                  htmlFor="std-time-input"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  {t.stdTime24}
                </label>
                <input
                  id="std-time-input"
                  type="time"
                  value={manual24Time}
                  onChange={(e) => handleManual24Change(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.ethTimeLabel} ({isAm ? manualEthPreview.periodAm : `${manualEthPreview.periodEn} · ${manualEthPreview.periodAm}`})
                </label>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={t.ethTimeLabel}
                    value={manualEthHour}
                    onChange={(e) => handleManualEthChange(Number(e.target.value), manualEthMin, manualEthNight)}
                    className="h-10 px-2 text-sm font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                  >
                    {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <span className="font-mono text-neutral-500">:</span>
                  <select
                    aria-label={t.ethTimeLabel}
                    value={manualEthMin}
                    onChange={(e) => handleManualEthChange(manualEthHour, Number(e.target.value), manualEthNight)}
                    className="h-10 px-2 text-sm font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                  >
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                      <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleManualEthChange(manualEthHour, manualEthMin, !manualEthNight)}
                    className="h-10 px-2.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
                  >
                    {manualEthNight ? t.nightCycle : t.dayCycle}
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
            {t.timeHint}
          </p>
        </section>

        {/* Next Major Holiday Card */}
        {nextMajorHoliday && (
          <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  {t.nextUpcomingHoliday}
                </span>
                <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-amber-400 tabular-nums">
                  {formatCountdownI18n(nextMajorHoliday.daysUntil, lang)}
                </span>
              </div>

              <div className="mt-4">
                <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-neutral-50">
                  <span className={isAm ? 'font-ethiopic' : ''}>
                    {isAm ? nextMajorHoliday.nameAm : nextMajorHoliday.nameEn}
                  </span>
                  <span className="ml-2 text-sm font-normal text-neutral-500 dark:text-neutral-400">
                    {isAm ? nextMajorHoliday.nameEn.split(' (')[0] : <span className="font-ethiopic text-base">{nextMajorHoliday.nameAm}</span>}
                  </span>
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
                  <span>{formatEthDate(nextMajorHoliday.ethDate, { amharic: isAm, geez: useGeez, includeSuffix: true })}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isAm ? getWeekdayFromGreg(nextMajorHoliday.gregDate).amharic : getWeekdayFromGreg(nextMajorHoliday.gregDate).english},{' '}
                    {displayGregDate(nextMajorHoliday.gregDate)}
                  </span>
                </div>
                <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                  {isAm && HOLIDAY_AMHARIC_DESCRIPTIONS[nextMajorHoliday.id]?.descriptionAm
                    ? HOLIDAY_AMHARIC_DESCRIPTIONS[nextMajorHoliday.id].descriptionAm
                    : nextMajorHoliday.description}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onSelectEth(nextMajorHoliday.ethDate, 'eth-to-greg')}
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.loadIntoConverter}
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenAddReminderForDate(
                    nextMajorHoliday.ethDate,
                    nextMajorHoliday.nameEn,
                    nextMajorHoliday.id
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5" />
                {remindedHolidayIds.has(nextMajorHoliday.id) ? t.manageReminder : t.addReminderInline}
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Saved Conversion History */}
      {history.length > 0 && (
        <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              <History className="w-3.5 h-3.5" />
              {t.savedConversions}
            </div>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-[#991B1B] dark:text-neutral-400 dark:hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.clearAll}
            </button>
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectEth(item.ethDate, item.direction)}
                className="w-full flex items-center justify-between gap-4 px-5 py-2.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm tabular-nums">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {formatEthDate(item.ethDate, { amharic: isAm, geez: useGeez, includeSuffix: true })}
                  </span>
                  <span className="text-neutral-400" aria-hidden="true">↔</span>
                  <span className="text-neutral-600 dark:text-neutral-400">
                    {displayGregDate(item.gregDate)}
                  </span>
                </div>
                <span className="text-xs text-neutral-400 whitespace-nowrap">
                  {isAm ? getWeekdayFromGreg(item.gregDate).shortAm : getWeekdayFromGreg(item.gregDate).shortEn}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
