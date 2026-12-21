import { useEffect, useMemo, useState } from 'react';
import { Bell, Download, Moon, Plus, Sun, X } from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { ConverterView } from './components/ConverterView';
import { HolidaysView } from './components/HolidaysView';
import { ReminderModal } from './components/ReminderModal';
import { RemindersView } from './components/RemindersView';
import {
  EthDate,
  GregDate,
  ethiopianToGregorian,
  formatEthDate,
  formatGregDate,
  getTodayEth,
  getTodayGreg,
} from './lib/ethiopianCalendar';
import { Language, UI_COPY, formatCountdownI18n } from './lib/i18n';
import {
  ConversionHistoryItem,
  ReminderItem,
  UserPreferences,
  getNotificationPermission,
  loadHistory,
  loadPreferences,
  loadReminders,
  resolveAllReminders,
  saveHistory,
  savePreferences,
  saveReminders,
  triggerDueBrowserNotifications,
} from './lib/reminders';

type AppTab = 'converter' | 'calendar' | 'holidays' | 'reminders';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function App() {
  const todayEth = useMemo(() => getTodayEth(), []);
  const todayGreg = useMemo(() => getTodayGreg(), []);

  const [tab, setTab] = useState<AppTab>('converter');
  const [selectedEth, setSelectedEth] = useState<EthDate>(todayEth);
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [reminders, setReminders] = useState<ReminderItem[]>(() => loadReminders());
  const [history, setHistory] = useState<ConversionHistoryItem[]>(() => loadHistory());
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermission()
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in window.navigator && (window.navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Reminder Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<ReminderItem | null>(null);
  const [modalInitialEth, setModalInitialEth] = useState<EthDate | undefined>(undefined);
  const [modalInitialHolidayId, setModalInitialHolidayId] = useState<string | undefined>(undefined);
  const [modalInitialTitle, setModalInitialTitle] = useState<string | undefined>(undefined);

  const lang: Language = prefs.language === 'am' ? 'am' : 'en';
  const t = UI_COPY[lang];
  const isAm = lang === 'am';

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'converter', label: t.nav.converter },
    { id: 'calendar', label: t.nav.calendar },
    { id: 'holidays', label: t.nav.holidays },
    { id: 'reminders', label: t.nav.reminders },
  ];

  // Sync dark mode class and document lang attribute
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = lang;
    savePreferences(prefs);
  }, [prefs, lang]);

  useEffect(() => {
    saveReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const resolvedReminders = useMemo(
    () => resolveAllReminders(reminders, todayGreg),
    [reminders, todayGreg]
  );

  const dueAlerts = useMemo(
    () => resolvedReminders.filter((r) => r.isDueNow),
    [resolvedReminders]
  );

  const remindedHolidayIds = useMemo(() => {
    const set = new Set<string>();
    for (const r of reminders) {
      if (r.source === 'holiday' && r.holidayId && r.enabled) {
        set.add(r.holidayId);
      }
    }
    return set;
  }, [reminders]);

  // Attempt browser notification once when due reminders exist and permission is granted
  useEffect(() => {
    if (notificationPermission === 'granted' && dueAlerts.length > 0) {
      triggerDueBrowserNotifications(dueAlerts);
    }
  }, [notificationPermission, dueAlerts]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleInstallApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
      return;
    }

    showToast(
      isAm
        ? 'አፕል መግቢያ ምናሌ ወይም አሳሹን የላይኛውን መምረጫ በመጠቀም “ይህን መተግበሪያ ጫን” ይምረጡ'
        : 'Use your browser menu and choose “Install app” or “Add to Home Screen”'
    );
  };

  const handleRequestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        const sent = triggerDueBrowserNotifications(dueAlerts);
        showToast(sent > 0 ? t.toastNotifEnabledWithCount(sent) : t.toastNotifEnabled);
      }
    } catch {
      setNotificationPermission('unsupported');
    }
  };

  const handleSaveReminder = (input: Omit<ReminderItem, 'id' | 'createdAt'> & { id?: string }) => {
    if (input.id) {
      setReminders((prev) =>
        prev.map((item) =>
          item.id === input.id
            ? { ...item, ...input, id: item.id, createdAt: item.createdAt }
            : item
        )
      );
      showToast(t.toastReminderUpdated);
    } else {
      const newItem: ReminderItem = {
        ...input,
        id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setReminders((prev) => [...prev, newItem]);
      showToast(t.toastReminderSaved(input.title));
    }
  };

  const handleToggleHolidayReminder = (holidayId: string, nameEn: string, nameAm: string) => {
    const label = isAm ? nameAm : nameEn;
    const existing = reminders.find((r) => r.source === 'holiday' && r.holidayId === holidayId);
    if (existing) {
      if (existing.enabled) {
        setReminders((prev) => prev.map((r) => (r.id === existing.id ? { ...r, enabled: false } : r)));
        showToast(t.toastReminderPaused(label));
      } else {
        setReminders((prev) => prev.map((r) => (r.id === existing.id ? { ...r, enabled: true } : r)));
        showToast(t.toastReminderEnabled(label));
      }
    } else {
      const newItem: ReminderItem = {
        id: `rem-${holidayId}-${Date.now()}`,
        source: 'holiday',
        holidayId,
        title: nameEn,
        titleAm: nameAm,
        recurringAnnually: true,
        leadDays: 3,
        enabled: true,
        createdAt: new Date().toISOString(),
      };
      setReminders((prev) => [...prev, newItem]);
      showToast(t.toastReminderSaved(label));
    }
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    showToast(t.toastReminderDeleted);
  };

  const handleToggleReminderEnabled = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleSaveToHistory = (eth: EthDate, greg: GregDate, direction: 'eth-to-greg' | 'greg-to-eth') => {
    const key = `${eth.year}-${eth.month}-${eth.day}`;
    const exists = history.some((h) => `${h.ethDate.year}-${h.ethDate.month}-${h.ethDate.day}` === key);
    if (exists) {
      showToast(t.toastAlreadySaved);
      return;
    }
    const item: ConversionHistoryItem = {
      id: `hist-${Date.now()}`,
      ethDate: eth,
      gregDate: greg,
      direction,
      savedAt: new Date().toISOString(),
    };
    setHistory((prev) => [item, ...prev].slice(0, 12));
    showToast(
      t.toastDateSaved(
        formatEthDate(eth, { amharic: isAm, geez: prefs.useGeezNumerals, includeSuffix: true })
      )
    );
  };

  const openBlankModal = () => {
    setEditingReminder(null);
    setModalInitialEth(undefined);
    setModalInitialHolidayId(undefined);
    setModalInitialTitle(undefined);
    setModalOpen(true);
  };

  const openModalForDate = (eth: EthDate, defaultTitle?: string, holidayId?: string) => {
    const existingHoliday = holidayId
      ? reminders.find((r) => r.source === 'holiday' && r.holidayId === holidayId)
      : undefined;
    if (existingHoliday) {
      setEditingReminder(existingHoliday);
      setModalInitialEth(undefined);
      setModalInitialHolidayId(undefined);
      setModalInitialTitle(undefined);
    } else {
      setEditingReminder(null);
      setModalInitialEth(eth);
      setModalInitialHolidayId(holidayId);
      setModalInitialTitle(defaultTitle);
    }
    setModalOpen(true);
  };

  const openEditModal = (reminder: ReminderItem) => {
    setEditingReminder(reminder);
    setModalInitialEth(undefined);
    setModalInitialHolidayId(undefined);
    setModalInitialTitle(undefined);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#111827] dark:bg-[#0D1117] dark:text-[#F3F4F6] transition-colors">
      {/* Slim Top Attribution Bar */}
      <div className="border-b border-neutral-200/80 dark:border-neutral-800 bg-[#14532D] text-white dark:bg-[#0B2E1A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-center sm:justify-start gap-2 text-xs font-medium tracking-wide tabular-nums whitespace-nowrap">
          <span className={isAm ? 'font-ethiopic' : ''}>{t.studentLabel}</span>
          <span aria-hidden="true" className="opacity-60">·</span>
          <span className="font-mono">{t.studentIdLabel}</span>
        </div>
      </div>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#161B22]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => setTab('converter')}
            className="font-display text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium h-full" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative h-full inline-flex items-center px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#14532D] dark:text-emerald-400 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {item.label}
                  {item.id === 'reminders' && dueAlerts.length > 0 && (
                    <span className="ml-1.5 font-mono text-xs text-[#B45309] dark:text-amber-400 tabular-nums">
                      ({dueAlerts.length})
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#14532D] dark:bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openBlankModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#14532D] hover:bg-[#166534] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.addReminder}
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          className="md:hidden border-t border-neutral-100 dark:border-neutral-800 px-3 flex items-center gap-1 overflow-x-auto h-10"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#14532D]/10 text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {item.label}
                {item.id === 'reminders' && dueAlerts.length > 0 ? ` (${dueAlerts.length})` : ''}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {/* Workspace Utility Toolbar (Today readout + Language & Preferences) */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-neutral-200/80 dark:border-neutral-800 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-neutral-600 dark:text-neutral-400 tabular-nums">
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">{t.today}</span>
            <span aria-hidden="true">·</span>
            <span>
              {formatEthDate(todayEth, {
                amharic: isAm,
                geez: prefs.useGeezNumerals,
                includeSuffix: true,
              })}
            </span>
            {!isAm && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-ethiopic text-neutral-700 dark:text-neutral-300">
                  {formatEthDate(todayEth, { amharic: true, geez: true, includeSuffix: true })}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{formatGregDate(todayGreg)} G.C.</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {/* Bilingual Language Switcher: English | አማርኛ */}
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22]"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, language: 'en' }))}
                aria-pressed={!isAm}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  !isAm
                    ? 'bg-[#14532D] text-white'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, language: 'am' }))}
                aria-pressed={isAm}
                className={`px-2.5 py-1 text-xs font-medium font-ethiopic rounded transition-colors whitespace-nowrap cursor-pointer ${
                  isAm
                    ? 'bg-[#14532D] text-white'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                አማርኛ
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, useGeezNumerals: !p.useGeezNumerals }))}
              aria-pressed={prefs.useGeezNumerals}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                prefs.useGeezNumerals
                  ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D] dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              {t.geezNumerals}
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-700 dark:text-neutral-300 hover:text-[#14532D] dark:hover:text-emerald-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {isAm ? 'አፕ ጫን' : 'Install app'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' }))}
              aria-label={prefs.theme === 'light' ? t.switchToDark : t.switchToLight}
              className="p-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer"
            >
              {prefs.theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Non-blocking Upcoming Holiday Alert Banner */}
        {!dismissedBanner && dueAlerts.length > 0 && tab !== 'reminders' && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-4 h-4 text-[#B45309] dark:text-amber-400 shrink-0" />
              <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 truncate">
                <span className={`font-semibold ${isAm ? 'font-ethiopic' : ''}`}>
                  {isAm && dueAlerts[0].reminder.titleAm
                    ? dueAlerts[0].reminder.titleAm
                    : dueAlerts[0].reminder.title}
                </span>
                <span className="mx-1.5 text-neutral-400" aria-hidden="true">·</span>
                <span className="font-mono text-[#B45309] dark:text-amber-400 font-medium tabular-nums">
                  {formatCountdownI18n(dueAlerts[0].daysUntil, lang)}
                </span>
                {dueAlerts.length > 1 && (
                  <span className="ml-1.5 text-neutral-500 dark:text-neutral-400">
                    (+{dueAlerts.length - 1} {t.more})
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTab('reminders')}
                className="text-xs font-semibold text-[#B45309] dark:text-amber-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                {t.viewAlerts}
              </button>
              <button
                type="button"
                onClick={() => setDismissedBanner(true)}
                aria-label={t.dismissBanner}
                className="p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active View */}
        {tab === 'converter' && (
          <ConverterView
            selectedEth={selectedEth}
            onSelectEth={(eth) => setSelectedEth(eth)}
            useGeez={prefs.useGeezNumerals}
            lang={lang}
            history={history}
            onSaveToHistory={handleSaveToHistory}
            onClearHistory={() => {
              setHistory([]);
              showToast(t.toastHistoryCleared);
            }}
            onOpenCalendarForDate={(eth) => {
              setSelectedEth(eth);
              setTab('calendar');
            }}
            onOpenAddReminderForDate={openModalForDate}
            remindedHolidayIds={remindedHolidayIds}
          />
        )}

        {tab === 'calendar' && (
          <CalendarView
            selectedEth={selectedEth}
            onSelectEth={setSelectedEth}
            primaryMode={prefs.calendarPrimary}
            onChangePrimaryMode={(mode) => setPrefs((p) => ({ ...p, calendarPrimary: mode }))}
            useGeez={prefs.useGeezNumerals}
            lang={lang}
            resolvedReminders={resolvedReminders}
            onOpenConverterForDate={(eth) => {
              setSelectedEth(eth);
              setTab('converter');
            }}
            onOpenAddReminderForDate={openModalForDate}
          />
        )}

        {tab === 'holidays' && (
          <HolidaysView
            useGeez={prefs.useGeezNumerals}
            lang={lang}
            remindedHolidayIds={remindedHolidayIds}
            onToggleHolidayReminder={handleToggleHolidayReminder}
            onJumpToCalendar={(eth) => {
              setSelectedEth(eth);
              setTab('calendar');
            }}
          />
        )}

        {tab === 'reminders' && (
          <RemindersView
            resolvedReminders={resolvedReminders}
            useGeez={prefs.useGeezNumerals}
            lang={lang}
            notificationPermission={notificationPermission}
            onRequestNotificationPermission={handleRequestNotificationPermission}
            onAddReminder={openBlankModal}
            onEditReminder={openEditModal}
            onDeleteReminder={handleDeleteReminder}
            onToggleReminderEnabled={handleToggleReminderEnabled}
            onJumpToCalendar={(eth) => {
              setSelectedEth(eth);
              setTab('calendar');
            }}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-[#161B22]/60 py-4 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            {t.footerLeft} · {t.studentLabel} ({t.studentIdLabel})
          </span>
          <span>
            {t.today}: {formatEthDate(todayEth, { amharic: isAm, includeSuffix: true })} · {formatGregDate(ethiopianToGregorian(todayEth))}
          </span>
        </div>
      </footer>

      {/* Reminder Composer Modal */}
      <ReminderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveReminder}
        lang={lang}
        initialEthDate={modalInitialEth}
        initialHolidayId={modalInitialHolidayId}
        initialTitle={modalInitialTitle}
        editingReminder={editingReminder}
      />

      {/* Transient Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-neutral-800 dark:border-neutral-700 bg-neutral-900 dark:bg-neutral-800 text-white px-4 py-2.5 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
