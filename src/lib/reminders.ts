import {
  EthDate,
  GregDate,
  clampEthDate,
  diffDaysGreg,
  ethiopianToGregorian,
  getTodayEth,
  getTodayGreg,
  gregorianToEthiopian,
  toISODate,
} from './ethiopianCalendar';
import { getHolidaysForEthiopianYear } from './holidays';

export type ReminderSource = 'holiday' | 'custom';

export interface ReminderItem {
  id: string;
  source: ReminderSource;
  holidayId?: string; // e.g., 'genna', 'timkat', 'fasika'
  title: string;
  titleAm?: string;
  ethMonth?: number; // for custom Ethiopian date reminders
  ethDay?: number;
  ethYear?: number; // used when recurringAnnually is false
  recurringAnnually: boolean;
  leadDays: number; // 0 = on the day, 1 = 1 day before, 3, 7, 14
  note?: string;
  enabled: boolean;
  createdAt: string;
}

export interface ResolvedReminder {
  reminder: ReminderItem;
  nextEthDate: EthDate;
  nextGregDate: GregDate;
  isoDate: string;
  daysUntil: number;
  daysUntilAlert: number;
  isDueNow: boolean; // alert day has arrived or passed up to event day
}

const REMINDERS_STORAGE_KEY = 'zemen_reminders_v1';
const NOTIFIED_LOG_KEY = 'zemen_notified_keys_v1';
const HISTORY_STORAGE_KEY = 'zemen_conversion_history_v1';
const PREFS_STORAGE_KEY = 'zemen_preferences_v1';

export interface ConversionHistoryItem {
  id: string;
  ethDate: EthDate;
  gregDate: GregDate;
  direction: 'eth-to-greg' | 'greg-to-eth';
  savedAt: string;
}

export interface UserPreferences {
  language: 'en' | 'am';
  useGeezNumerals: boolean;
  showAmharicLabels: boolean;
  theme: 'light' | 'dark';
  calendarPrimary: 'ethiopian' | 'gregorian';
}

export const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  useGeezNumerals: false,
  showAmharicLabels: true,
  theme: 'light',
  calendarPrimary: 'ethiopian',
};

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: 'default-genna',
    source: 'holiday',
    holidayId: 'genna',
    title: 'Genna (Ethiopian Christmas)',
    titleAm: 'ገና',
    recurringAnnually: true,
    leadDays: 3,
    note: 'Prepare holiday meal and check church service times.',
    enabled: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'default-timkat',
    source: 'holiday',
    holidayId: 'timkat',
    title: 'Timkat (Ethiopian Epiphany)',
    titleAm: 'ጥምቀት',
    recurringAnnually: true,
    leadDays: 7,
    note: 'Ketera procession takes place the evening before on Tir 10.',
    enabled: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'default-fasika',
    source: 'holiday',
    holidayId: 'fasika',
    title: 'Fasika (Ethiopian Easter)',
    titleAm: 'ፋሲካ',
    recurringAnnually: true,
    leadDays: 7,
    note: 'End of the 55-day Abiy Tsom fast.',
    enabled: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'default-enkutatash',
    source: 'holiday',
    holidayId: 'enkutatash',
    title: 'Enkutatash (Ethiopian New Year)',
    titleAm: 'እንቁጣጣሽ',
    recurringAnnually: true,
    leadDays: 7,
    note: 'First day of Meskerem.',
    enabled: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

export const LEAD_DAY_OPTIONS = [
  { value: 0, label: 'On the day' },
  { value: 1, label: '1 day before' },
  { value: 3, label: '3 days before' },
  { value: 7, label: '1 week before' },
  { value: 14, label: '2 weeks before' },
];

export function loadReminders(): ReminderItem[] {
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_REMINDERS;
    return parsed;
  } catch {
    return DEFAULT_REMINDERS;
  }
}

export function saveReminders(items: ReminderItem[]): void {
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota failures
  }
}

export function loadHistory(): ConversionHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: ConversionHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 12)));
  } catch {
    // ignore
  }
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function resolveReminder(reminder: ReminderItem, fromGreg?: GregDate): ResolvedReminder | null {
  const todayGreg = fromGreg ?? getTodayGreg();
  const todayEth = gregorianToEthiopian(todayGreg);

  let nextEthDate: EthDate | null = null;
  let nextGregDate: GregDate | null = null;

  if (reminder.source === 'holiday' && reminder.holidayId) {
    const candidates = [
      ...getHolidaysForEthiopianYear(todayEth.year),
      ...getHolidaysForEthiopianYear(todayEth.year + 1),
      ...getHolidaysForEthiopianYear(todayEth.year + 2),
    ]
      .filter((h) => h.id === reminder.holidayId)
      .map((h) => ({ h, days: diffDaysGreg(todayGreg, h.gregDate) }))
      .filter((x) => x.days >= 0)
      .sort((a, b) => a.days - b.days);

    if (candidates.length === 0) return null;
    nextEthDate = candidates[0].h.ethDate;
    nextGregDate = candidates[0].h.gregDate;
  } else if (reminder.ethMonth && reminder.ethDay) {
    if (reminder.recurringAnnually) {
      const thisYearCandidate = clampEthDate({
        year: todayEth.year,
        month: reminder.ethMonth,
        day: reminder.ethDay,
      });
      const thisYearGreg = ethiopianToGregorian(thisYearCandidate);
      if (diffDaysGreg(todayGreg, thisYearGreg) >= 0) {
        nextEthDate = thisYearCandidate;
        nextGregDate = thisYearGreg;
      } else {
        const nextYearCandidate = clampEthDate({
          year: todayEth.year + 1,
          month: reminder.ethMonth,
          day: reminder.ethDay,
        });
        nextEthDate = nextYearCandidate;
        nextGregDate = ethiopianToGregorian(nextYearCandidate);
      }
    } else {
      const targetYear = reminder.ethYear ?? getTodayEth().year;
      nextEthDate = clampEthDate({
        year: targetYear,
        month: reminder.ethMonth,
        day: reminder.ethDay,
      });
      nextGregDate = ethiopianToGregorian(nextEthDate);
    }
  }

  if (!nextEthDate || !nextGregDate) return null;
  const daysUntil = diffDaysGreg(todayGreg, nextGregDate);
  const daysUntilAlert = daysUntil - reminder.leadDays;
  const isDueNow = reminder.enabled && daysUntil >= 0 && daysUntil <= reminder.leadDays;

  return {
    reminder,
    nextEthDate,
    nextGregDate,
    isoDate: toISODate(nextGregDate),
    daysUntil,
    daysUntilAlert,
    isDueNow,
  };
}

export function resolveAllReminders(reminders: ReminderItem[], fromGreg?: GregDate): ResolvedReminder[] {
  return reminders
    .map((r) => resolveReminder(r, fromGreg))
    .filter((r): r is ResolvedReminder => r !== null)
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function formatCountdown(daysUntil: number): string {
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  if (daysUntil === -1) return 'Yesterday';
  if (daysUntil < 0) return `${Math.abs(daysUntil)} days ago`;
  if (daysUntil < 60) return `In ${daysUntil} days`;
  const months = Math.floor(daysUntil / 30);
  const rem = daysUntil % 30;
  return rem > 0 ? `In ${months} mo ${rem} d` : `In ${months} months`;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function triggerDueBrowserNotifications(resolved: ResolvedReminder[]): number {
  if (typeof window === 'undefined' || !('Notification' in window)) return 0;
  if (Notification.permission !== 'granted') return 0;

  let notified: Record<string, boolean> = {};
  try {
    notified = JSON.parse(window.localStorage.getItem(NOTIFIED_LOG_KEY) || '{}');
  } catch {
    notified = {};
  }

  let sent = 0;
  for (const item of resolved) {
    if (!item.isDueNow) continue;
    const key = `${item.reminder.id}:${item.isoDate}`;
    if (notified[key]) continue;

    const timing = item.daysUntil === 0 ? 'is today' : `is in ${item.daysUntil} day${item.daysUntil === 1 ? '' : 's'}`;
    try {
      new Notification(`Zemen Reminder: ${item.reminder.title}`, {
        body: `${item.reminder.title} ${timing} (${item.isoDate}).${item.reminder.note ? ` ${item.reminder.note}` : ''}`,
      });
      notified[key] = true;
      sent += 1;
    } catch {
      // Browser blocked notification instantiation inside iframe
    }
  }

  if (sent > 0) {
    try {
      window.localStorage.setItem(NOTIFIED_LOG_KEY, JSON.stringify(notified));
    } catch {
      // ignore
    }
  }
  return sent;
}

function escapeICS(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function formatICSDate(greg: GregDate): string {
  return `${String(greg.year).padStart(4, '0')}${String(greg.month).padStart(2, '0')}${String(greg.day).padStart(2, '0')}`;
}

export function exportRemindersToICS(resolved: ResolvedReminder[]): void {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Zemen Calendar//Ethiopian Holiday Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Zemen Ethiopian Reminders',
  ];

  for (const item of resolved) {
    if (!item.reminder.enabled) continue;
    const dtStart = formatICSDate(item.nextGregDate);
    const nextDayDate = new Date(Date.UTC(item.nextGregDate.year, item.nextGregDate.month - 1, item.nextGregDate.day + 1));
    const dtEnd = formatICSDate({
      year: nextDayDate.getUTCFullYear(),
      month: nextDayDate.getUTCMonth() + 1,
      day: nextDayDate.getUTCDate(),
    });

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${item.reminder.id}-${dtStart}@zemen.local`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
    lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
    lines.push(`SUMMARY:${escapeICS(item.reminder.title)}`);
    const descParts = [
      `Ethiopian date: ${item.nextEthDate.year}-${item.nextEthDate.month}-${item.nextEthDate.day}`,
      item.reminder.note || '',
    ].filter(Boolean);
    lines.push(`DESCRIPTION:${escapeICS(descParts.join(' | '))}`);
    if (item.reminder.leadDays >= 0) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICS(item.reminder.title)}`);
      lines.push(item.reminder.leadDays === 0 ? 'TRIGGER:PT9H' : `TRIGGER:-P${item.reminder.leadDays}D`);
      lines.push('END:VALARM');
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'zemen-ethiopian-reminders.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
