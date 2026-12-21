import { Bell, Calendar, Download, Edit3, Plus, Trash2 } from 'lucide-react';
import {
  EthDate,
  formatEthDate,
  formatGregDate,
  getWeekdayFromGreg,
} from '../lib/ethiopianCalendar';
import {
  GREGORIAN_MONTHS_AM,
  Language,
  UI_COPY,
  formatCountdownI18n,
  formatLeadDaysI18n,
} from '../lib/i18n';
import {
  ReminderItem,
  ResolvedReminder,
  exportRemindersToICS,
} from '../lib/reminders';

interface RemindersViewProps {
  resolvedReminders: ResolvedReminder[];
  useGeez: boolean;
  lang: Language;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotificationPermission: () => void;
  onAddReminder: () => void;
  onEditReminder: (reminder: ReminderItem) => void;
  onDeleteReminder: (id: string) => void;
  onToggleReminderEnabled: (id: string) => void;
  onJumpToCalendar: (eth: EthDate) => void;
}

export function RemindersView({
  resolvedReminders,
  useGeez,
  lang,
  notificationPermission,
  onRequestNotificationPermission,
  onAddReminder,
  onEditReminder,
  onDeleteReminder,
  onToggleReminderEnabled,
  onJumpToCalendar,
}: RemindersViewProps) {
  const t = UI_COPY[lang];
  const isAm = lang === 'am';

  const dueNow = resolvedReminders.filter((r) => r.isDueNow);
  const enabledCount = resolvedReminders.filter((r) => r.reminder.enabled).length;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 ${isAm ? 'font-ethiopic' : ''}`}>
            {t.remindersTitle}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {t.remindersSubtitle(enabledCount)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={enabledCount === 0}
            onClick={() => exportRemindersToICS(resolvedReminders)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            {t.exportIcs}
          </button>
          <button
            type="button"
            onClick={onAddReminder}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.newReminder}
          </button>
        </div>
      </div>

      {/* Browser Notification Permission Bar */}
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Bell className="w-4 h-4 text-[#14532D] dark:text-emerald-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {t.browserAlerts}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
              {notificationPermission === 'granted' && t.alertsGranted}
              {notificationPermission === 'default' && t.alertsDefault}
              {notificationPermission === 'denied' && t.alertsDenied}
              {notificationPermission === 'unsupported' && t.alertsUnsupported}
            </p>
          </div>
        </div>
        {notificationPermission === 'default' && (
          <button
            type="button"
            onClick={onRequestNotificationPermission}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#14532D] text-[#14532D] dark:border-emerald-500 dark:text-emerald-400 hover:bg-[#14532D] hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.enableNotifications}
          </button>
        )}
      </section>

      {/* Due Soon Alerts */}
      {dueNow.length > 0 && (
        <section className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-5">
          <h2 className="text-xs font-semibold text-[#B45309] dark:text-amber-400 pb-3 border-b border-amber-200/70 dark:border-amber-900/50">
            {t.upcomingAlertsTitle(dueNow.length)}
          </h2>
          <div className="divide-y divide-amber-200/60 dark:divide-amber-900/40">
            {dueNow.map((item) => (
              <div key={item.reminder.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    <span className={isAm ? 'font-ethiopic' : ''}>
                      {isAm && item.reminder.titleAm ? item.reminder.titleAm : item.reminder.title}
                    </span>
                    {!isAm && item.reminder.titleAm && (
                      <span className="ml-2 font-ethiopic text-xs font-normal text-neutral-600 dark:text-neutral-400">
                        {item.reminder.titleAm}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-neutral-700 dark:text-neutral-300 tabular-nums">
                    {formatEthDate(item.nextEthDate, { amharic: isAm, geez: useGeez, includeSuffix: true })} ·{' '}
                    {isAm
                      ? `${GREGORIAN_MONTHS_AM[item.nextGregDate.month - 1]} ${item.nextGregDate.day}, ${item.nextGregDate.year}`
                      : formatGregDate(item.nextGregDate)}
                    {item.reminder.note ? ` · ${item.reminder.note}` : ''}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-amber-400 tabular-nums whitespace-nowrap">
                  {formatCountdownI18n(item.daysUntil, lang)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Reminders List */}
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#161B22] overflow-hidden">
        <div className="hidden md:grid grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_140px] gap-4 px-5 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#0D1117]/60 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <span>{t.colEventRule}</span>
          <span>{t.colNextOccurrence}</span>
          <span className="text-right">{t.colCountdown}</span>
          <span className="text-right">{t.colActions}</span>
        </div>

        {resolvedReminders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {t.noRemindersYet}
            </p>
            <button
              type="button"
              onClick={onAddReminder}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.createFirstReminder}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {resolvedReminders.map((item) => {
              const { reminder } = item;
              const leadLabel = formatLeadDaysI18n(reminder.leadDays, lang);

              return (
                <div
                  key={reminder.id}
                  className={`grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_110px_140px] gap-2 md:gap-4 items-center px-5 py-4 transition-colors ${
                    reminder.enabled ? '' : 'opacity-55'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={reminder.enabled}
                        onChange={() => onToggleReminderEnabled(reminder.id)}
                        aria-label={reminder.title}
                        className="rounded border-neutral-300 text-[#14532D] focus:ring-[#14532D] shrink-0 cursor-pointer"
                      />
                      <span className={`text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate ${isAm ? 'font-ethiopic' : ''}`}>
                        {isAm && reminder.titleAm ? reminder.titleAm : reminder.title}
                      </span>
                      {!isAm && reminder.titleAm && (
                        <span className="font-ethiopic text-xs text-neutral-500 dark:text-neutral-400 truncate hidden sm:inline">
                          {reminder.titleAm}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 pl-6 text-xs text-neutral-500 dark:text-neutral-400">
                      <span>{reminder.source === 'holiday' ? t.sourceHoliday : t.sourceCustom}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{isAm ? `${leadLabel} ${t.notifyPrefix.replace('፦', '')}` : `${t.notifyPrefix} ${leadLabel.toLowerCase()}`}</span>
                      {reminder.recurringAnnually && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{t.repeatsYearly}</span>
                        </>
                      )}
                    </div>
                    {reminder.note && (
                      <p className="mt-1 pl-6 text-xs text-neutral-600 dark:text-neutral-400 line-clamp-1">
                        {reminder.note}
                      </p>
                    )}
                  </div>

                  <div className="pl-6 md:pl-0 text-sm text-neutral-800 dark:text-neutral-200 tabular-nums">
                    <div>{formatEthDate(item.nextEthDate, { amharic: isAm, geez: useGeez, includeSuffix: true })}</div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      {isAm ? getWeekdayFromGreg(item.nextGregDate).shortAm : getWeekdayFromGreg(item.nextGregDate).shortEn},{' '}
                      {isAm
                        ? `${GREGORIAN_MONTHS_AM[item.nextGregDate.month - 1]} ${item.nextGregDate.day}, ${item.nextGregDate.year}`
                        : formatGregDate(item.nextGregDate)}
                    </div>
                  </div>

                  <div className="pl-6 md:pl-0 md:text-right text-xs font-mono tabular-nums">
                    <span
                      className={
                        item.isDueNow
                          ? 'font-semibold text-[#B45309] dark:text-amber-400'
                          : 'text-neutral-700 dark:text-neutral-300'
                      }
                    >
                      {formatCountdownI18n(item.daysUntil, lang)}
                    </span>
                  </div>

                  <div className="pl-6 md:pl-0 flex md:justify-end items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onJumpToCalendar(item.nextEthDate)}
                      aria-label={t.viewInCalendar}
                      title={t.viewInCalendar}
                      className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditReminder(reminder)}
                      aria-label={t.editReminder}
                      title={t.editReminder}
                      className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(reminder.id)}
                      aria-label={t.toastReminderDeleted}
                      title={t.toastReminderDeleted}
                      className="p-2 rounded-lg text-neutral-500 hover:text-[#991B1B] dark:text-neutral-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
