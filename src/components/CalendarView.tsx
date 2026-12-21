import { useMemo } from 'react';
import { ArrowRightLeft, Bell, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  ETHIOPIAN_MONTHS,
  EthDate,
  GREGORIAN_MONTHS,
  GREGORIAN_MONTHS_SHORT,
  GregDate,
  WEEKDAYS,
  diffDaysGreg,
  ethiopianToGregorian,
  formatEthDate,
  formatGregDate,
  getEthiopianDaysInMonth,
  getGregorianDaysInMonth,
  getTodayEth,
  getTodayGreg,
  getWeekdayFromEth,
  getWeekdayFromGreg,
  gregorianToEthiopian,
  isEthiopianLeapYear,
  toGeezNumber,
  toISODate,
} from '../lib/ethiopianCalendar';
import {
  EthiopianHoliday,
  getHolidaysForEthiopianYear,
} from '../lib/holidays';
import {
  GREGORIAN_MONTHS_AM,
  GREGORIAN_MONTHS_SHORT_AM,
  HOLIDAY_AMHARIC_DESCRIPTIONS,
  HOLIDAY_CATEGORY_LABELS_I18N,
  Language,
  UI_COPY,
  formatCountdownI18n,
} from '../lib/i18n';
import { ResolvedReminder } from '../lib/reminders';

interface CalendarViewProps {
  selectedEth: EthDate;
  onSelectEth: (eth: EthDate) => void;
  primaryMode: 'ethiopian' | 'gregorian';
  onChangePrimaryMode: (mode: 'ethiopian' | 'gregorian') => void;
  useGeez: boolean;
  lang: Language;
  resolvedReminders: ResolvedReminder[];
  onOpenConverterForDate: (eth: EthDate) => void;
  onOpenAddReminderForDate: (eth: EthDate, defaultTitle?: string, holidayId?: string) => void;
}

interface CalendarCell {
  isoDate: string;
  eth: EthDate;
  greg: GregDate;
  isToday: boolean;
  isSelected: boolean;
  holidays: EthiopianHoliday[];
  hasReminder: boolean;
}

export function CalendarView({
  selectedEth,
  onSelectEth,
  primaryMode,
  onChangePrimaryMode,
  useGeez,
  lang,
  resolvedReminders,
  onOpenConverterForDate,
  onOpenAddReminderForDate,
}: CalendarViewProps) {
  const t = UI_COPY[lang];
  const isAm = lang === 'am';
  const gMonths = isAm ? GREGORIAN_MONTHS_AM : GREGORIAN_MONTHS;
  const gMonthsShort = isAm ? GREGORIAN_MONTHS_SHORT_AM : GREGORIAN_MONTHS_SHORT;

  const todayGreg = useMemo(() => getTodayGreg(), []);
  const todayEth = useMemo(() => getTodayEth(), []);
  const todayISO = useMemo(() => toISODate(todayGreg), [todayGreg]);
  const selectedGreg = useMemo(() => ethiopianToGregorian(selectedEth), [selectedEth]);
  const selectedISO = useMemo(() => toISODate(selectedGreg), [selectedGreg]);

  const reminderISOSet = useMemo(() => {
    const s = new Set<string>();
    for (const r of resolvedReminders) {
      if (r.reminder.enabled) s.add(r.isoDate);
    }
    return s;
  }, [resolvedReminders]);

  const holidayMap = useMemo(() => {
    const map = new Map<string, EthiopianHoliday[]>();
    const years = new Set([selectedEth.year - 1, selectedEth.year, selectedEth.year + 1]);
    for (const y of years) {
      for (const h of getHolidaysForEthiopianYear(y)) {
        const list = map.get(h.isoDate) ?? [];
        list.push(h);
        map.set(h.isoDate, list);
      }
    }
    return map;
  }, [selectedEth.year]);

  const { leadingBlanks, cells, headerTitle, headerSubtitle, rangeLabel } = useMemo(() => {
    if (primaryMode === 'ethiopian') {
      const m = selectedEth.month;
      const y = selectedEth.year;
      const count = getEthiopianDaysInMonth(y, m);
      const firstWeekday = getWeekdayFromEth({ year: y, month: m, day: 1 }).index;
      const meta = ETHIOPIAN_MONTHS[m - 1];
      const firstGreg = ethiopianToGregorian({ year: y, month: m, day: 1 });
      const lastGreg = ethiopianToGregorian({ year: y, month: m, day: count });

      const built: CalendarCell[] = [];
      for (let d = 1; d <= count; d++) {
        const eth: EthDate = { year: y, month: m, day: d };
        const greg = ethiopianToGregorian(eth);
        const isoDate = toISODate(greg);
        built.push({
          isoDate,
          eth,
          greg,
          isToday: isoDate === todayISO,
          isSelected: isoDate === selectedISO,
          holidays: holidayMap.get(isoDate) ?? [],
          hasReminder: reminderISOSet.has(isoDate),
        });
      }

      const rangeStr =
        firstGreg.month === lastGreg.month
          ? `${gMonths[firstGreg.month - 1]} ${firstGreg.day}–${lastGreg.day}, ${lastGreg.year}`
          : `${gMonthsShort[firstGreg.month - 1]} ${firstGreg.day} – ${gMonthsShort[lastGreg.month - 1]} ${lastGreg.day}, ${lastGreg.year}`;

      return {
        leadingBlanks: firstWeekday,
        cells: built,
        headerTitle: `${isAm ? meta.amharic : meta.english} ${useGeez ? toGeezNumber(y) : y}`,
        headerSubtitle: isAm ? `${meta.english} · ${meta.seasonAm}` : `${meta.amharic} · ${meta.seasonEn}`,
        rangeLabel: rangeStr,
      };
    }

    const m = selectedGreg.month;
    const y = selectedGreg.year;
    const count = getGregorianDaysInMonth(y, m);
    const firstWeekday = getWeekdayFromGreg({ year: y, month: m, day: 1 }).index;
    const firstEth = gregorianToEthiopian({ year: y, month: m, day: 1 });
    const lastEth = gregorianToEthiopian({ year: y, month: m, day: count });

    const built: CalendarCell[] = [];
    for (let d = 1; d <= count; d++) {
      const greg: GregDate = { year: y, month: m, day: d };
      const eth = gregorianToEthiopian(greg);
      const isoDate = toISODate(greg);
      built.push({
        isoDate,
        eth,
        greg,
        isToday: isoDate === todayISO,
        isSelected: isoDate === selectedISO,
        holidays: holidayMap.get(isoDate) ?? [],
        hasReminder: reminderISOSet.has(isoDate),
      });
    }

    const firstMeta = isAm ? ETHIOPIAN_MONTHS[firstEth.month - 1].amharic : ETHIOPIAN_MONTHS[firstEth.month - 1].english;
    const lastMeta = isAm ? ETHIOPIAN_MONTHS[lastEth.month - 1].amharic : ETHIOPIAN_MONTHS[lastEth.month - 1].english;
    const suffix = isAm ? 'ዓ.ም' : 'E.C.';
    const rangeStr =
      firstEth.year === lastEth.year
        ? firstEth.month === lastEth.month
          ? `${firstMeta} ${firstEth.day}–${lastEth.day}, ${lastEth.year} ${suffix}`
          : `${firstMeta} ${firstEth.day} – ${lastMeta} ${lastEth.day}, ${lastEth.year} ${suffix}`
        : `${firstMeta} ${firstEth.year} – ${lastMeta} ${lastEth.year} ${suffix}`;

    return {
      leadingBlanks: firstWeekday,
      cells: built,
      headerTitle: `${gMonths[m - 1]} ${y}`,
      headerSubtitle: t.gregPrimarySubtitle,
      rangeLabel: rangeStr,
    };
  }, [primaryMode, selectedEth, selectedGreg, todayISO, selectedISO, holidayMap, reminderISOSet, useGeez, isAm, gMonths, gMonthsShort, t.gregPrimarySubtitle]);

  const handlePrevMonth = () => {
    if (primaryMode === 'ethiopian') {
      const prevM = selectedEth.month === 1 ? 13 : selectedEth.month - 1;
      const prevY = selectedEth.month === 1 ? selectedEth.year - 1 : selectedEth.year;
      onSelectEth({ year: prevY, month: prevM, day: 1 });
    } else {
      const prevM = selectedGreg.month === 1 ? 12 : selectedGreg.month - 1;
      const prevY = selectedGreg.month === 1 ? selectedGreg.year - 1 : selectedGreg.year;
      onSelectEth(gregorianToEthiopian({ year: prevY, month: prevM, day: 1 }));
    }
  };

  const handleNextMonth = () => {
    if (primaryMode === 'ethiopian') {
      const nextM = selectedEth.month === 13 ? 1 : selectedEth.month + 1;
      const nextY = selectedEth.month === 13 ? selectedEth.year + 1 : selectedEth.year;
      onSelectEth({ year: nextY, month: nextM, day: 1 });
    } else {
      const nextM = selectedGreg.month === 12 ? 1 : selectedGreg.month + 1;
      const nextY = selectedGreg.month === 12 ? selectedGreg.year + 1 : selectedGreg.year;
      onSelectEth(gregorianToEthiopian({ year: nextY, month: nextM, day: 1 }));
    }
  };

  const selectedHolidays = holidayMap.get(selectedISO) ?? [];
  const selectedReminders = resolvedReminders.filter((r) => r.isoDate === selectedISO && r.reminder.enabled);
  const selectedWeekday = getWeekdayFromGreg(selectedGreg);
  const offsetDays = diffDaysGreg(todayGreg, selectedGreg);
  const monthHolidays = useMemo(() => cells.flatMap((c) => c.holidays), [cells]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 ${isAm ? 'font-ethiopic' : ''}`}>
            {headerTitle}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-neutral-600 dark:text-neutral-400">
            <span className="font-ethiopic">{headerSubtitle}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{rangeLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Primary Calendar Toggle */}
          <div className="inline-flex items-center gap-0.5 p-0.5 bg-neutral-200/70 dark:bg-neutral-800 rounded-lg">
            <button
              type="button"
              onClick={() => onChangePrimaryMode('ethiopian')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                primaryMode === 'ethiopian'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {t.ethPrimaryToggle}
            </button>
            <button
              type="button"
              onClick={() => onChangePrimaryMode('gregorian')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                primaryMode === 'gregorian'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {t.gregPrimaryToggle}
            </button>
          </div>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={t.prevMonth}
              className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectEth(todayEth)}
              className="h-9 px-3 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.today}
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={t.nextMonth}
              className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Quick Jump Ribbon */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {primaryMode === 'ethiopian'
          ? ETHIOPIAN_MONTHS.map((m) => {
              const active = m.number === selectedEth.month;
              const isPagume = m.number === 13;
              const pagumeDays = isEthiopianLeapYear(selectedEth.year) ? 6 : 5;
              return (
                <button
                  key={m.number}
                  type="button"
                  onClick={() => onSelectEth({ year: selectedEth.year, month: m.number, day: 1 })}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#14532D] border-[#14532D] text-white'
                      : 'bg-white dark:bg-[#161B22] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-[#14532D]/40'
                  } ${isAm ? 'font-ethiopic' : ''}`}
                >
                  {isAm ? m.amharic : m.english}
                  {isPagume ? ` (${pagumeDays})` : ''}
                </button>
              );
            })
          : gMonthsShort.map((m, idx) => {
              const active = idx + 1 === selectedGreg.month;
              return (
                <button
                  key={`${m}-${idx}`}
                  type="button"
                  onClick={() => onSelectEth(gregorianToEthiopian({ year: selectedGreg.year, month: idx + 1, day: 1 }))}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#14532D] border-[#14532D] text-white'
                      : 'bg-white dark:bg-[#161B22] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-[#14532D]/40'
                  }`}
                >
                  {m}
                </button>
              );
            })}
      </div>

      {/* Main Split: Grid + Day Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5 items-start">
        {/* Calendar Matrix */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#0D1117]/60">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd.index}
                className="px-2 py-2.5 text-center text-xs font-semibold text-neutral-600 dark:text-neutral-400"
              >
                {isAm ? (
                  <>
                    <span className="font-ethiopic">{wd.shortAm}</span>
                    <span className="hidden md:block text-[11px] font-normal text-neutral-400 dark:text-neutral-500 mt-0.5">
                      {wd.shortEn}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">{wd.shortEn}</span>
                    <span className="sm:hidden">{wd.shortEn.slice(0, 2)}</span>
                    <span className="hidden md:block font-ethiopic text-[11px] font-normal text-neutral-400 dark:text-neutral-500 mt-0.5">
                      {wd.shortAm}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-neutral-100 dark:divide-neutral-800/80">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div
                key={`blank-${i}`}
                className="min-h-[68px] sm:min-h-[88px] bg-neutral-50/40 dark:bg-[#0D1117]/30"
              />
            ))}

            {cells.map((cell) => {
              const primaryNum =
                primaryMode === 'ethiopian'
                  ? useGeez
                    ? toGeezNumber(cell.eth.day)
                    : String(cell.eth.day)
                  : String(cell.greg.day);
              const secondaryLabel =
                primaryMode === 'ethiopian'
                  ? `${gMonthsShort[cell.greg.month - 1]} ${cell.greg.day}`
                  : isAm
                  ? `${ETHIOPIAN_MONTHS[cell.eth.month - 1].amharic.slice(0, 3)} ${cell.eth.day}`
                  : `${ETHIOPIAN_MONTHS[cell.eth.month - 1].english.slice(0, 3)} ${cell.eth.day}`;
              const hasHoliday = cell.holidays.length > 0;

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => onSelectEth(cell.eth)}
                  className={`min-h-[68px] sm:min-h-[88px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition-colors cursor-pointer relative ${
                    cell.isSelected
                      ? 'bg-[#14532D]/8 dark:bg-emerald-950/40 ring-1 ring-inset ring-[#14532D] dark:ring-emerald-500'
                      : cell.isToday
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/35'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span
                      className={`text-sm sm:text-base font-semibold tabular-nums leading-none ${
                        cell.isToday
                          ? 'text-[#14532D] dark:text-emerald-400'
                          : hasHoliday
                          ? 'text-[#B45309] dark:text-amber-400'
                          : 'text-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      {primaryNum}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums leading-none">
                      {secondaryLabel}
                    </span>
                  </div>

                  <div className="mt-1 space-y-0.5 w-full overflow-hidden">
                    {cell.isToday && (
                      <div className="text-[10px] font-semibold text-[#14532D] dark:text-emerald-400 truncate">
                        {t.today}
                      </div>
                    )}
                    {cell.holidays.slice(0, 1).map((h) => (
                      <div
                        key={h.key}
                        className={`text-[10px] font-medium text-[#B45309] dark:text-amber-400 truncate ${isAm ? 'font-ethiopic' : ''}`}
                        title={isAm ? h.nameAm : h.nameEn}
                      >
                        {isAm ? h.nameAm : h.nameEn.split(' (')[0]}
                      </div>
                    ))}
                    {cell.hasReminder && (
                      <div className="flex items-center gap-0.5 text-[10px] font-medium text-[#14532D] dark:text-emerald-400 truncate">
                        <Bell className="w-2.5 h-2.5 shrink-0" />
                        <span className="hidden sm:inline truncate">{t.reminderChip}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Day Inspector */}
        <aside className="space-y-4">
          <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] p-5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              <span className={isAm ? 'font-ethiopic' : ''}>{isAm ? selectedWeekday.amharic : selectedWeekday.english}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{formatCountdownI18n(offsetDays, lang)}</span>
            </div>

            <h2 className={`mt-2 font-display text-xl font-semibold text-neutral-900 dark:text-neutral-50 tabular-nums ${isAm ? 'font-ethiopic' : ''}`}>
              {formatEthDate(selectedEth, { amharic: isAm, geez: useGeez, includeSuffix: true })}
            </h2>
            <div className={`mt-0.5 text-sm text-[#14532D] dark:text-emerald-400 ${!isAm ? 'font-ethiopic' : ''}`}>
              {formatEthDate(selectedEth, { amharic: !isAm, geez: !isAm || useGeez, includeSuffix: true })}
            </div>

            <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">{isAm ? 'እ.ኤ.አ' : 'Gregorian'}</span>
              <span className="font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
                {isAm ? `${gMonths[selectedGreg.month - 1]} ${selectedGreg.day}, ${selectedGreg.year}` : formatGregDate(selectedGreg)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span>ISO</span>
              <span className="font-mono tabular-nums">{selectedISO}</span>
            </div>

            {selectedHolidays.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
                {selectedHolidays.map((h) => {
                  const amDesc = HOLIDAY_AMHARIC_DESCRIPTIONS[h.id]?.descriptionAm;
                  return (
                    <div key={h.key}>
                      <div className="text-[11px] font-medium text-[#B45309] dark:text-amber-400">
                        {HOLIDAY_CATEGORY_LABELS_I18N[lang][h.category]}
                        {h.isPublicHoliday ? ` · ${t.publicHoliday}` : ''}
                      </div>
                      <div className={`text-sm font-semibold text-neutral-900 dark:text-neutral-100 ${isAm ? 'font-ethiopic' : ''}`}>
                        {isAm ? h.nameAm : h.nameEn}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {isAm ? h.nameEn.split(' (')[0] : <span className="font-ethiopic">{h.nameAm}</span>}
                      </div>
                      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {isAm && amDesc ? amDesc : h.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedReminders.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-1.5">
                <div className="text-[11px] font-semibold text-[#14532D] dark:text-emerald-400">
                  {t.activeReminders}
                </div>
                {selectedReminders.map((r) => (
                  <div key={r.reminder.id} className="text-xs text-neutral-700 dark:text-neutral-300">
                    {isAm && r.reminder.titleAm ? r.reminder.titleAm : r.reminder.title}
                    <span className="ml-1.5 text-neutral-400">
                      ({r.reminder.leadDays === 0 ? (isAm ? 'በዕለቱ' : 'On day') : isAm ? `${r.reminder.leadDays} ቀን አስቀድሞ` : `${r.reminder.leadDays}d prior`})
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenAddReminderForDate(
                    selectedEth,
                    selectedHolidays[0]?.nameEn,
                    selectedHolidays[0]?.id
                  )
                }
                className="w-full py-2 px-3 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {t.setReminderForDate}
              </button>
              <button
                type="button"
                onClick={() => onOpenConverterForDate(selectedEth)}
                className="w-full py-2 px-3 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                {t.openInConverter}
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] p-5">
            <h3 className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 pb-2.5 border-b border-neutral-100 dark:border-neutral-800">
              {t.holidaysInMonth(monthHolidays.length)}
            </h3>
            {monthHolidays.length === 0 ? (
              <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                {t.noHolidaysInMonth}
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-neutral-100 dark:divide-neutral-800">
                {monthHolidays.map((h) => (
                  <li key={h.key}>
                    <button
                      type="button"
                      onClick={() => onSelectEth(h.ethDate)}
                      className="w-full py-2.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800/40 -mx-2 px-2 rounded-md transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate ${isAm ? 'font-ethiopic' : ''}`}>
                          {isAm ? h.nameAm : h.nameEn.split(' (')[0]}
                        </span>
                        <span className="text-[11px] font-mono text-[#B45309] dark:text-amber-400 tabular-nums shrink-0">
                          {primaryMode === 'ethiopian'
                            ? `${isAm ? ETHIOPIAN_MONTHS[h.ethDate.month - 1].amharic.slice(0, 3) : ETHIOPIAN_MONTHS[h.ethDate.month - 1].english.slice(0, 3)} ${h.ethDate.day}`
                            : `${gMonthsShort[h.gregDate.month - 1]} ${h.gregDate.day}`}
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {formatGregDate(h.gregDate, true)} · {formatEthDate(h.ethDate, { amharic: isAm })}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
