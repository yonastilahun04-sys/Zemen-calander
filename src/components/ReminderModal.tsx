import { FormEvent, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  ETHIOPIAN_MONTHS,
  EthDate,
  getEthiopianDaysInMonth,
  getTodayEth,
} from '../lib/ethiopianCalendar';
import { getHolidaysForEthiopianYear } from '../lib/holidays';
import { Language, UI_COPY, formatLeadDaysI18n } from '../lib/i18n';
import { LEAD_DAY_OPTIONS, ReminderItem, ReminderSource } from '../lib/reminders';

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (reminder: Omit<ReminderItem, 'id' | 'createdAt'> & { id?: string }) => void;
  lang: Language;
  initialEthDate?: EthDate;
  initialHolidayId?: string;
  initialTitle?: string;
  editingReminder?: ReminderItem | null;
}

export function ReminderModal({
  open,
  onClose,
  onSave,
  lang,
  initialEthDate,
  initialHolidayId,
  initialTitle,
  editingReminder,
}: ReminderModalProps) {
  const t = UI_COPY[lang];
  const isAm = lang === 'am';

  const todayEth = useMemo(() => getTodayEth(), []);
  const holidayCatalog = useMemo(() => {
    const raw = getHolidaysForEthiopianYear(todayEth.year);
    const seen = new Set<string>();
    return raw.filter((h) => {
      if (seen.has(h.id)) return false;
      seen.add(h.id);
      return true;
    });
  }, [todayEth.year]);

  const [source, setSource] = useState<ReminderSource>('holiday');
  const [holidayId, setHolidayId] = useState('genna');
  const [title, setTitle] = useState('');
  const [ethMonth, setEthMonth] = useState(todayEth.month);
  const [ethDay, setEthDay] = useState(todayEth.day);
  const [ethYear, setEthYear] = useState(todayEth.year);
  const [recurringAnnually, setRecurringAnnually] = useState(true);
  const [leadDays, setLeadDays] = useState(3);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingReminder) {
      setSource(editingReminder.source);
      setHolidayId(editingReminder.holidayId ?? 'genna');
      setTitle(editingReminder.title);
      setEthMonth(editingReminder.ethMonth ?? todayEth.month);
      setEthDay(editingReminder.ethDay ?? todayEth.day);
      setEthYear(editingReminder.ethYear ?? todayEth.year);
      setRecurringAnnually(editingReminder.recurringAnnually);
      setLeadDays(editingReminder.leadDays);
      setNote(editingReminder.note ?? '');
    } else if (initialHolidayId) {
      setSource('holiday');
      setHolidayId(initialHolidayId);
      const match = holidayCatalog.find((h) => h.id === initialHolidayId);
      setTitle(initialTitle ?? match?.nameEn ?? '');
      setRecurringAnnually(true);
      setLeadDays(3);
      setNote('');
    } else if (initialEthDate) {
      setSource('custom');
      setTitle(initialTitle ?? '');
      setEthMonth(initialEthDate.month);
      setEthDay(initialEthDate.day);
      setEthYear(initialEthDate.year);
      setRecurringAnnually(true);
      setLeadDays(1);
      setNote('');
    } else {
      setSource('holiday');
      setHolidayId('genna');
      setTitle('');
      setEthMonth(todayEth.month);
      setEthDay(todayEth.day);
      setEthYear(todayEth.year);
      setRecurringAnnually(true);
      setLeadDays(3);
      setNote('');
    }
  }, [open, editingReminder, initialHolidayId, initialEthDate, initialTitle, holidayCatalog, todayEth]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const maxDay = getEthiopianDaysInMonth(ethYear, ethMonth);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (source === 'holiday') {
      const selected = holidayCatalog.find((h) => h.id === holidayId);
      if (!selected) return;
      onSave({
        id: editingReminder?.id,
        source: 'holiday',
        holidayId: selected.id,
        title: title.trim() || selected.nameEn,
        titleAm: selected.nameAm,
        recurringAnnually: true,
        leadDays,
        note: note.trim() || undefined,
        enabled: editingReminder?.enabled ?? true,
      });
    } else {
      if (!title.trim()) return;
      onSave({
        id: editingReminder?.id,
        source: 'custom',
        title: title.trim(),
        ethMonth,
        ethDay: Math.min(ethDay, maxDay),
        ethYear: recurringAnnually ? undefined : ethYear,
        recurringAnnually,
        leadDays,
        note: note.trim() || undefined,
        enabled: editingReminder?.enabled ?? true,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 shadow-xl">
        {/* Android bottom-sheet drag handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mb-4" aria-hidden="true" />
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <h2 id="reminder-modal-title" className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-50">
            {editingReminder ? t.editReminder : t.addReminder}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Source toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            <button
              type="button"
              onClick={() => setSource('holiday')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                source === 'holiday'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.ethiopianHoliday}
            </button>
            <button
              type="button"
              onClick={() => setSource('custom')}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                source === 'custom'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.customDate}
            </button>
          </div>

          {source === 'holiday' ? (
            <div>
              <label htmlFor="rem-holiday" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                {t.holidayField}
              </label>
              <select
                id="rem-holiday"
                value={holidayId}
                onChange={(e) => {
                  setHolidayId(e.target.value);
                  const found = holidayCatalog.find((h) => h.id === e.target.value);
                  if (found) setTitle(found.nameEn);
                }}
                className="w-full h-10 px-3 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100"
              >
                {holidayCatalog.map((h) => (
                  <option key={h.id} value={h.id}>
                    {isAm ? `${h.nameAm} (${h.nameEn.split(' (')[0]})` : `${h.nameEn} (${h.nameAm})`}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="rem-title" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.reminderTitleField}
                </label>
                <input
                  id="rem-title"
                  type="text"
                  required
                  placeholder={t.reminderTitlePlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div className="grid grid-cols-12 gap-2.5">
                <div className="col-span-6">
                  <label htmlFor="rem-eth-month" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {t.ethMonthField}
                  </label>
                  <select
                    id="rem-eth-month"
                    value={ethMonth}
                    onChange={(e) => {
                      const m = Number(e.target.value);
                      setEthMonth(m);
                      const max = getEthiopianDaysInMonth(ethYear, m);
                      if (ethDay > max) setEthDay(max);
                    }}
                    className="w-full h-10 px-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100"
                  >
                    {ETHIOPIAN_MONTHS.map((m) => (
                      <option key={m.number} value={m.number}>
                        {isAm ? `${m.amharic} (${m.english})` : `${m.english} (${m.amharic})`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <label htmlFor="rem-eth-day" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {t.day}
                  </label>
                  <select
                    id="rem-eth-day"
                    value={Math.min(ethDay, maxDay)}
                    onChange={(e) => setEthDay(Number(e.target.value))}
                    className="w-full h-10 px-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums"
                  >
                    {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <label htmlFor="rem-eth-year" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {t.year}
                  </label>
                  <input
                    id="rem-eth-year"
                    type="number"
                    disabled={recurringAnnually}
                    value={ethYear}
                    onChange={(e) => setEthYear(Number(e.target.value) || todayEth.year)}
                    className="w-full h-10 px-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 tabular-nums disabled:opacity-45"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recurringAnnually}
                  onChange={(e) => setRecurringAnnually(e.target.checked)}
                  className="rounded border-neutral-300 text-[#14532D] focus:ring-[#14532D]"
                />
                {t.repeatYearlyLabel}
              </label>
            </>
          )}

          <div>
            <label htmlFor="rem-lead" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.notifyMeField}
            </label>
            <select
              id="rem-lead"
              value={leadDays}
              onChange={(e) => setLeadDays(Number(e.target.value))}
              className="w-full h-10 px-3 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100"
            >
              {LEAD_DAY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {formatLeadDaysI18n(opt.value, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rem-note" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.noteOptionalField}
            </label>
            <textarea
              id="rem-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F9FAFB] dark:bg-[#0D1117] text-neutral-900 dark:text-neutral-100 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors cursor-pointer"
            >
              {editingReminder ? t.saveChanges : t.saveReminder}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
