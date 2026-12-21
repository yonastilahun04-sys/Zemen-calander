import { HolidayCategory } from './holidays';

export type Language = 'en' | 'am';

export const HOLIDAY_CATEGORY_LABELS_I18N: Record<Language, Record<HolidayCategory, string>> = {
  en: {
    national: 'National',
    religious: 'Religious',
    cultural: 'Cultural',
    fasting: 'Fasting',
  },
  am: {
    national: 'ብሔራዊ',
    religious: 'ሃይማኖታዊ',
    cultural: 'ባህላዊ',
    fasting: 'ጾም',
  },
};

export const HOLIDAY_AMHARIC_DESCRIPTIONS: Record<string, { descriptionAm: string; traditionNoteAm?: string }> = {
  enkutatash: {
    descriptionAm: 'የክረምቱን ማለቂያ እና የአዲሱን ዓመት መባቻ በአደይ አበባ እና በባህላዊ ጭፈራ የሚያበስር የኢትዮጵያ አዲስ ዓመት በዓል ነው።',
    traditionNoteAm: 'በመስከረም 1 (ወይም ከጳጉሜ 6 በኋላ ባለው ዓመት መስከረም 12 እ.ኤ.አ.) ይከበራል።',
  },
  meskel: {
    descriptionAm: 'የጌታችን መስቀል መገኘት የሚታሰብበት ታላቅ በዓል ሲሆን በአደባባዮች ደመራ በመለኮስ ይከበራል።',
    traditionNoteAm: 'የደመራ ማብራት ሥነ ሥርዓት በመስከረም 16 ዋዜማ ይከናወናል።',
  },
  irreecha: {
    descriptionAm: 'በብሩህ የጸደይ (ቢራ) ወቅት መግባት ላይ ምስጋና የሚቀርብበት ታላቅ የኦሮሞ ባህላዊ የምስጋና በዓል ነው።',
    traditionNoteAm: 'በባህላዊ መንገድ ከመስቀል በኋላ ባለው እሑድ (ሆራ አርሰዲ) ይከበራል።',
  },
  genna: {
    descriptionAm: 'ከ43 ቀናት ጾመ ነቢያት በኋላ የኢየሱስ ክርስቶስን ልደት በሌሊት ቅዳሴ እና በገና ጨዋታ የሚያከብር በዓል ነው።',
    traditionNoteAm: 'በዘመነ ዮሐንስ ታኅሣሥ 28፣ በሌሎች ዓመታት ደግሞ ታኅሣሥ 29 (ጃንዋሪ 7) ይከበራል።',
  },
  timkat: {
    descriptionAm: 'የኢየሱስ ክርስቶስን በዮርዳኖስ ወንዝ መጠመቅ በታቦታት ጉዞ እና በውኃ ቡራኬ የሚያስብ በዩኔስኮ የተመዘገበ በዓል ነው።',
    traditionNoteAm: 'የከተራ ዋዜማ ጉዞ በጥር 10 ይካሄዳል።',
  },
  adwa: {
    descriptionAm: 'በ1888 ዓ.ም (1896 እ.ኤ.አ.) የኢትዮጵያን ሉዓላዊነት ያስከበረውን ታሪካዊ የዓድዋ ድል የሚዘክር ብሔራዊ በዓል ነው።',
    traditionNoteAm: 'በየዓመቱ የካቲት 23 ይከበራል።',
  },
  'workers-day': {
    descriptionAm: 'የዓለም ሠራተኞችን መብት እና አስተዋጽኦ የሚያከብር ዓለም አቀፍ በዓል ነው።',
    traditionNoteAm: 'በየዓመቱ ሚያዝያ 23 (ሜይ 1) ይውላል።',
  },
  'patriots-day': {
    descriptionAm: 'በ1933 ዓ.ም (1941 እ.ኤ.አ.) የኢትዮጵያ አርበኞች ያደረጉትን ተጋድሎ እና ድል የሚዘክር ቀን ነው።',
    traditionNoteAm: 'በየዓመቱ ሚያዝያ 27 (ሜይ 5) ይውላል።',
  },
  'ginbot-20': {
    descriptionAm: 'በ1983 ዓ.ም (1991 እ.ኤ.አ.) የደርግ ሥርዓት መውደቅን የሚያስታውስ ቀን ነው።',
    traditionNoteAm: 'ግንቦት 20 (ሜይ 28) ይውላል።',
  },
  buhe: {
    descriptionAm: 'በችቦ፣ በሙልሙል ዳቦ እና በልጆች «ሆያ ሆዬ» ጭፈራ የሚከበር የደብረ ታቦር (ቡሄ) በዓል ነው።',
    traditionNoteAm: 'ነሐሴ 13 (ኦገስት 19) ይውላል።',
  },
  nineveh: {
    descriptionAm: 'የነነዌ ሰዎችን ንስሐ የሚያስታውስ የ3 ቀናት ጾም ሲሆን የዓመቱን ተንቀሳቃሽ በዓላት ሁሉ መነሻ ቀን ይወስናል።',
  },
  'abiy-tsom': {
    descriptionAm: 'ወደ ፋሲካ (ትንሣኤ) የሚያደርሰው የ55 ቀናት ታላቅ የዓቢይ ጾም መጀመሪያ ነው።',
  },
  'debre-zeit': {
    descriptionAm: 'የዓቢይ ጾም እኩሌታ (አራተኛው ሰንበት) ሲሆን ጌታችን በደብረ ዘይት ተራራ ያስተማረውን የሚያስታውስ ነው።',
  },
  hosanna: {
    descriptionAm: 'ጌታችን ወደ ኢየሩሳሌም በክብር መግባቱን በዘንባባ ዝንጣፊ የሚያስታውስ የሆሣዕና ሰንበት ነው።',
  },
  siklet: {
    descriptionAm: 'ስቅለተ ኢየሱስን በስግደት፣ በጸሎት እና በምሕላ የሚያስብ ታላቅ የሐዘንና የጸሎት ቀን ነው።',
    traditionNoteAm: 'ከፋሲካ ሁለት ቀናት በፊት የሚውል ብሔራዊ በዓል ነው።',
  },
  fasika: {
    descriptionAm: 'የ55 ቀናቱን ዓቢይ ጾም በሌሊት ቅዳሴ እና በቤተሰብ ድግስ የሚፈስክ ታላቅ የትንሣኤ በዓል ነው።',
    traditionNoteAm: 'በባሕረ ሐሳብ ስሌት መሠረት በየዓመቱ ይሰላል።',
  },
  erget: {
    descriptionAm: 'ከፋሲካ በኋላ በ40ኛው ቀን የኢየሱስ ክርስቶስን ወደ ሰማይ ዕርገት የሚያስብ በዓል ነው።',
  },
  peraklitos: {
    descriptionAm: 'ከፋሲካ በኋላ በ50ኛው ቀን የመንፈስ ቅዱስን መውረድ የሚያከብር በዓል ነው።',
  },
  'eid-al-fitr': {
    descriptionAm: 'የረመዳንን ጾም መጠናቀቅ በጋራ ሶላት፣ በምጽዋት እና በቤተሰብ ስብስብ የሚያከብር የሙስሊም በዓል ነው።',
    traditionNoteAm: 'የጨረቃ ሂጅሪ ስሌት ስለሆነ በጨረቃ ዕይታ 1 ቀን ሊለያይ ይችላል።',
  },
  'eid-al-adha': {
    descriptionAm: 'የነቢዩ ኢብራሂምን መታዘዝ በጸሎት እና በመካፈል የሚያስብ የመሥዋዕት በዓል (ዓረፋ) ነው።',
    traditionNoteAm: 'የጨረቃ ሂጅሪ ስሌት ስለሆነ በጨረቃ ዕይታ 1 ቀን ሊለያይ ይችላል።',
  },
  mawlid: {
    descriptionAm: 'የነቢዩ መሐመድን ልደት በጸሎት፣ በዝክር እና በማህበራዊ መሰባሰብ የሚዘክር በዓል ነው።',
    traditionNoteAm: 'የጨረቃ ሂጅሪ ስሌት ስለሆነ በጨረቃ ዕይታ 1 ቀን ሊለያይ ይችላል።',
  },
};

export const GREGORIAN_MONTHS_AM = [
  'ጃንዋሪ', 'ፌብሩዋሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን',
  'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር',
];

export const GREGORIAN_MONTHS_SHORT_AM = [
  'ጃን', 'ፌብ', 'ማር', 'ኤፕ', 'ሜይ', 'ጁን',
  'ጁላ', 'ኦገ', 'ሴፕ', 'ኦክ', 'ኖቬ', 'ዲሴ',
];

export const EVANGELISTS_AM: Record<string, string> = {
  Yohannes: 'ዮሐንስ',
  Matewos: 'ማቴዎስ',
  Markos: 'ማርቆስ',
  Lukas: 'ሉቃስ',
};

export const SEASONS_AM_TO_EN_MAP = {
  en: {
    leap: (days: number) => `Leap year (Pagume ${days})`,
    common: (days: number) => `Common year (Pagume ${days})`,
  },
  am: {
    leap: (days: number) => `ዘመነ ሉቃስ (ጳጉሜ ${days})`,
    common: (days: number) => `መደበኛ ዓመት (ጳጉሜ ${days})`,
  },
};

export function formatCountdownI18n(daysUntil: number, lang: Language): string {
  if (lang === 'am') {
    if (daysUntil === 0) return 'ዛሬ';
    if (daysUntil === 1) return 'ነገ';
    if (daysUntil === -1) return 'ትላንት';
    if (daysUntil < 0) return `ከ${Math.abs(daysUntil)} ቀን በፊት`;
    if (daysUntil < 60) return `በ${daysUntil} ቀን`;
    const months = Math.floor(daysUntil / 30);
    const rem = daysUntil % 30;
    return rem > 0 ? `በ${months} ወር ከ${rem} ቀን` : `በ${months} ወር`;
  }
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  if (daysUntil === -1) return 'Yesterday';
  if (daysUntil < 0) return `${Math.abs(daysUntil)} days ago`;
  if (daysUntil < 60) return `In ${daysUntil} days`;
  const months = Math.floor(daysUntil / 30);
  const rem = daysUntil % 30;
  return rem > 0 ? `In ${months} mo ${rem} d` : `In ${months} months`;
}

export function formatLeadDaysI18n(leadDays: number, lang: Language): string {
  if (lang === 'am') {
    if (leadDays === 0) return 'በዕለቱ';
    if (leadDays === 1) return '1 ቀን አስቀድሞ';
    if (leadDays === 7) return '1 ሳምንት አስቀድሞ';
    if (leadDays === 14) return '2 ሳምንት አስቀድሞ';
    return `${leadDays} ቀን አስቀድሞ`;
  }
  if (leadDays === 0) return 'On the day';
  if (leadDays === 1) return '1 day before';
  if (leadDays === 7) return '1 week before';
  if (leadDays === 14) return '2 weeks before';
  return `${leadDays} days before`;
}

export const UI_COPY = {
  en: {
    brand: 'Zemen',
    studentLabel: 'Yonas Tilahun',
    studentIdLabel: 'ID 02841/17',
    nav: {
      converter: 'Converter',
      calendar: 'Calendar',
      holidays: 'Holidays',
      reminders: 'Reminders',
    },
    addReminder: 'Add Reminder',
    today: 'Today',
    geezNumerals: 'Ge’ez Numerals',
    langSwitchToAm: 'አማርኛ',
    langSwitchToEn: 'English',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    viewAlerts: 'View alerts',
    dismissBanner: 'Dismiss reminder banner',
    more: 'more',
    footerLeft: 'Zemen Calendar · Ethiopian & Gregorian Date Converter',

    // Converter
    converterTitle: 'Ethiopian & Gregorian Date Converter',
    converterSubtitle:
      'Instant two-way conversion across all 13 Ethiopian months including Pagume, with Ge’ez numerals and holiday lookup.',
    jumpToToday: 'Jump to Today',
    saveDate: 'Save Date',
    ethiopianCalendar: 'Ethiopian Calendar',
    ethiopianCalendarSub: 'የኢትዮጵያ ዘመን አቆጣጠር',
    gregorianCalendar: 'Gregorian Calendar',
    gregorianCalendarSub: 'International Standard',
    copy: 'Copy',
    copied: 'Copied',
    month13: 'Month (1–13)',
    month: 'Month',
    day: 'Day',
    year: 'Year',
    dayOfYear: (day: number, total: number) => `Day ${day} of ${total}`,
    leapYearGreg: 'Leap year',
    commonYearGreg: 'Common year',
    yearGap: (gap: number) => `${gap} year gap at this date`,
    zemene: 'Zemene',
    publicHoliday: 'Public holiday',
    movableDate: 'Movable date',
    viewInCalendar: 'View in Calendar',
    setReminder: 'Set Reminder',
    reminderSet: 'Reminder Set',
    quickJump: 'Quick jump:',
    openInGrid: (monthName: string) => `Open ${monthName} in 13-month grid`,
    ethTimeConverter: 'Ethiopian Time Converter',
    live: 'Live',
    convert: 'Convert',
    ethClockLocal: 'Ethiopian Clock (from local time)',
    stdClock12: 'Standard 12-Hour Time',
    dayStarts6am: 'Day starts at 6:00 AM (12:00)',
    stdTime24: 'Standard 24-Hour Time',
    ethTimeLabel: 'Ethiopian Time',
    dayCycle: 'Day',
    nightCycle: 'Night',
    timeHint: 'In Ethiopia, 6:00 AM is 12:00 dawn, 7:00 AM is 1:00 morning, and 6:00 PM is 12:00 evening.',
    nextUpcomingHoliday: 'Next Upcoming Holiday',
    loadIntoConverter: 'Load into converter',
    manageReminder: 'Manage reminder',
    addReminderInline: 'Add reminder',
    savedConversions: 'Saved Conversions',
    clearAll: 'Clear all',
    switchSide: 'Switch active conversion side',

    // Calendar
    ethPrimaryToggle: 'Ethiopian (13 mo)',
    gregPrimaryToggle: 'Gregorian (12 mo)',
    gregPrimarySubtitle: 'Gregorian Primary View',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    reminderChip: 'Reminder',
    activeReminders: 'Active Reminders',
    setReminderForDate: 'Set Reminder for This Date',
    openInConverter: 'Open in Converter',
    holidaysInMonth: (count: number) => `Holidays in This Month (${count})`,
    noHolidaysInMonth: 'No major Ethiopian holidays fall in this month.',

    // Holidays
    holidaysTitle: (yearStr: string) => `Ethiopian Holidays — ${yearStr} E.C.`,
    prevYear: 'Previous Ethiopian year',
    nextYear: 'Next Ethiopian year',
    all: 'All',
    publicOnly: 'Public holidays only',
    searchPlaceholder: 'Search holidays or dates...',
    colHoliday: 'Holiday',
    colEthDate: 'Ethiopian Date',
    colGregDate: 'Gregorian Date',
    colStatus: 'Status',
    colReminder: 'Reminder',
    noMatchingHolidays: 'No holidays match your current filter.',
    resetFilters: 'Reset filters',
    publicShort: 'Public',
    movableShort: 'Movable',
    reminded: 'Reminded',
    remind: 'Remind',
    notePrefix: 'Note:',

    // Reminders
    remindersTitle: 'Holiday & Date Reminders',
    remindersSubtitle: (count: number) =>
      `${count} active reminder${count === 1 ? '' : 's'} saved locally on this device. Export to Google, Apple, or Outlook calendars anytime.`,
    exportIcs: 'Export .ics',
    newReminder: 'New Reminder',
    browserAlerts: 'Browser Alerts',
    alertsGranted:
      'Browser notifications are enabled. You will receive desktop alerts when a reminder enters its lead window while this app is open.',
    alertsDefault:
      'Turn on browser notifications to receive desktop alerts ahead of your selected Ethiopian holidays and personal dates.',
    alertsDenied:
      'Browser notifications are blocked in your browser settings. Upcoming reminders remain highlighted here in the app, and you can export an .ics file for system alerts.',
    alertsUnsupported:
      'Browser notifications are unavailable in this environment. Use the in-app alerts below or export an .ics file to your device calendar.',
    enableNotifications: 'Enable Notifications',
    upcomingAlertsTitle: (count: number) => `Upcoming Alert${count === 1 ? '' : 's'} (${count})`,
    colEventRule: 'Event & Alert Rule',
    colNextOccurrence: 'Next Occurrence',
    colCountdown: 'Countdown',
    colActions: 'Actions',
    noRemindersYet: 'You have no reminders saved yet.',
    createFirstReminder: 'Create Your First Reminder',
    sourceHoliday: 'Holiday',
    sourceCustom: 'Custom date',
    notifyPrefix: 'Notify',
    repeatsYearly: 'Repeats yearly',

    // Modal
    editReminder: 'Edit Reminder',
    ethiopianHoliday: 'Ethiopian Holiday',
    customDate: 'Custom Date',
    holidayField: 'Holiday',
    reminderTitleField: 'Reminder Title',
    reminderTitlePlaceholder: 'e.g., Family birthday, Anniversary, Memorial',
    ethMonthField: 'Ethiopian Month',
    repeatYearlyLabel: 'Repeat every Ethiopian year on this month and day',
    notifyMeField: 'Notify Me',
    noteOptionalField: 'Note (optional)',
    notePlaceholder: 'Add preparation notes or details...',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    saveReminder: 'Save Reminder',

    // Toasts
    toastNotifEnabled: 'Browser notifications enabled',
    toastNotifEnabledWithCount: (n: number) => `Notifications enabled · ${n} alert sent`,
    toastReminderUpdated: 'Reminder updated',
    toastReminderSaved: (t: string) => `Reminder saved: ${t}`,
    toastReminderPaused: (t: string) => `Reminder paused: ${t}`,
    toastReminderEnabled: (t: string) => `Reminder enabled: ${t}`,
    toastReminderDeleted: 'Reminder deleted',
    toastAlreadySaved: 'Already saved in history',
    toastDateSaved: (d: string) => `Saved ${d}`,
    toastHistoryCleared: 'Conversion history cleared',
  },
  am: {
    brand: 'ዘመን',
    studentLabel: 'ዮናስ ጥላሁን',
    studentIdLabel: 'መታወቂያ 02841/17',
    nav: {
      converter: 'መቀየሪያ',
      calendar: 'ቀን መቁጠሪያ',
      holidays: 'በዓላት',
      reminders: 'ማስታወሻዎች',
    },
    addReminder: 'ማስታወሻ ጨምር',
    today: 'ዛሬ',
    geezNumerals: 'ግዕዝ ቁጥሮች',
    langSwitchToAm: 'አማርኛ',
    langSwitchToEn: 'English',
    switchToDark: 'ወደ ጨለማ ገጽታ ቀይር',
    switchToLight: 'ወደ ብሩህ ገጽታ ቀይር',
    viewAlerts: 'ማስታወቂያዎችን እይ',
    dismissBanner: 'ማስታወቂያውን ዝጋ',
    more: 'ተጨማሪ',
    footerLeft: 'ዘመን ቀን መቁጠሪያ · የኢትዮጵያ እና የግሪጎሪያን ቀን መቀየሪያ',

    // Converter
    converterTitle: 'የኢትዮጵያ እና የግሪጎሪያን ቀን መቀየሪያ',
    converterSubtitle:
      'ጳጉሜን ጨምሮ በ13ቱ የኢትዮጵያ ወራት እና በግሪጎሪያን ቀን መቁጠሪያ መካከል ፈጣን ቀን መቀየሪያ፣ የግዕዝ ቁጥር እና የበዓላት መረጃ።',
    jumpToToday: 'ወደ ዛሬ ሂድ',
    saveDate: 'ቀኑን አስቀምጥ',
    ethiopianCalendar: 'የኢትዮጵያ ቀን መቁጠሪያ',
    ethiopianCalendarSub: 'ዓ.ም',
    gregorianCalendar: 'የግሪጎሪያን ቀን መቁጠሪያ',
    gregorianCalendarSub: 'እ.ኤ.አ',
    copy: 'ቅዳ',
    copied: 'ተቀድቷል',
    month13: 'ወር (1–13)',
    month: 'ወር',
    day: 'ቀን',
    year: 'ዓመት',
    dayOfYear: (day: number, total: number) => `ከ${total} ቀናት ${day}ኛ ቀን`,
    leapYearGreg: 'ጳጉሜ 6 / ረዥም ዓመት',
    commonYearGreg: 'መደበኛ ዓመት',
    yearGap: (gap: number) => `በዚህ ቀን የ${gap} ዓመት ልዩነት አለ`,
    zemene: 'ዘመነ',
    publicHoliday: 'ብሔራዊ በዓል',
    movableDate: 'ተንቀሳቃሽ በዓል',
    viewInCalendar: 'በቀን መቁጠሪያ እይ',
    setReminder: 'ማስታወሻ አስቀምጥ',
    reminderSet: 'ማስታወሻ ተይዟል',
    quickJump: 'ፈጣን ምርጫ:',
    openInGrid: (monthName: string) => `${monthName}ን በ13 ወር ሠንጠረዥ ክፈት`,
    ethTimeConverter: 'የኢትዮጵያ ሰዓት መቀየሪያ',
    live: 'ቀጥታ',
    convert: 'ቀይር',
    ethClockLocal: 'የኢትዮጵያ ሰዓት (ከአካባቢ ሰዓት)',
    stdClock12: 'ዓለም አቀፍ ሰዓት (12-ሰዓት)',
    dayStarts6am: 'ቀኑ የሚጀምረው ከጠዋቱ 12:00 (6:00 AM) ነው',
    stdTime24: 'ዓለም አቀፍ ሰዓት (24-ሰዓት)',
    ethTimeLabel: 'የኢትዮጵያ ሰዓት',
    dayCycle: 'ቀን',
    nightCycle: 'ምሽት',
    timeHint: 'በኢትዮጵያ 6:00 AM ማለት 12:00 ንጋት፣ 7:00 AM ማለት 1:00 ጠዋት፣ 6:00 PM ማለት 12:00 ምሽት ነው።',
    nextUpcomingHoliday: 'ቀጣይ የሚመጣ በዓል',
    loadIntoConverter: 'ወደ መቀየሪያ አስገባ',
    manageReminder: 'ማስታወሻውን አስተዳድር',
    addReminderInline: 'ማስታወሻ ጨምር',
    savedConversions: 'የተቀመጡ ቀናት',
    clearAll: 'ሁሉንም አጽዳ',
    switchSide: 'የመቀየሪያ አቅጣጫ ቀይር',

    // Calendar
    ethPrimaryToggle: 'የኢትዮጵያ (13 ወር)',
    gregPrimaryToggle: 'የግሪጎሪያን (12 ወር)',
    gregPrimarySubtitle: 'የግሪጎሪያን ዋና ዕይታ',
    prevMonth: 'ያለፈው ወር',
    nextMonth: 'ቀጣዩ ወር',
    reminderChip: 'ማስታወሻ',
    activeReminders: 'ንቁ ማስታወሻዎች',
    setReminderForDate: 'ለዚህ ቀን ማስታወሻ ጨምር',
    openInConverter: 'በመቀየሪያ ክፈት',
    holidaysInMonth: (count: number) => `በዚህ ወር ያሉ በዓላት (${count})`,
    noHolidaysInMonth: 'በዚህ ወር ታላላቅ የኢትዮጵያ በዓላት የሉም።',

    // Holidays
    holidaysTitle: (yearStr: string) => `የኢትዮጵያ በዓላት — ${yearStr} ዓ.ም`,
    prevYear: 'ያለፈው ዓመት',
    nextYear: 'ቀጣዩ ዓመት',
    all: 'ሁሉም',
    publicOnly: 'ብሔራዊ በዓላት ብቻ',
    searchPlaceholder: 'በዓል ወይም ቀን ፈልግ...',
    colHoliday: 'በዓል',
    colEthDate: 'የኢትዮጵያ ቀን',
    colGregDate: 'የግሪጎሪያን ቀን',
    colStatus: 'ቀሪ ጊዜ',
    colReminder: 'ማስታወሻ',
    noMatchingHolidays: 'ከፍለጋዎ ጋር የሚዛመድ በዓል አልተገኘም።',
    resetFilters: 'ማጣሪያ አጽዳ',
    publicShort: 'ብሔራዊ',
    movableShort: 'ተንቀሳቃሽ',
    reminded: 'ተይዟል',
    remind: 'አስታውሰኝ',
    notePrefix: 'ማስታወሻ:',

    // Reminders
    remindersTitle: 'የበዓላት እና የቀን ማስታወሻዎች',
    remindersSubtitle: (count: number) =>
      `${count} ንቁ ማስታወሻ በዚህ መሳሪያ ላይ ተቀምጧል። በማንኛውም ጊዜ ወደ Google፣ Apple ወይም Outlook ቀን መቁጠሪያ ማውረድ ይችላሉ።`,
    exportIcs: '.ics አውርድ',
    newReminder: 'አዲስ ማስታወሻ',
    browserAlerts: 'የአሳሽ ማስታወቂያዎች',
    alertsGranted:
      'የአሳሽ ማስታወቂያዎች ነቅተዋል። መተግበሪያው ክፍት እያለ ማስታወሻዎ ሲደርስ ማሳወቂያ ይደርስዎታል።',
    alertsDefault:
      'ከበዓላት እና ከግል ቀናትዎ አስቀድሞ ማሳወቂያ እንዲደርስዎ የአሳሽ ማስታወቂያዎችን ያብሩ።',
    alertsDenied:
      'የአሳሽ ማስታወቂያዎች ታግደዋል። ማስታወሻዎችዎ እዚህ ውስጥ ይታያሉ፤ እንዲሁም .ics ፋይል በማውረድ በስልክዎ ላይ መጠቀም ይችላሉ።',
    alertsUnsupported:
      'በዚህ አካባቢ የአሳሽ ማስታወቂያ አይደገፍም። በመተግበሪያው ውስጥ ያሉትን ማስጠንቀቂያዎች ይጠቀሙ ወይም .ics ፋይል ያውርዱ።',
    enableNotifications: 'ማስታወቂያ አብራ',
    upcomingAlertsTitle: (count: number) => `የቀረቡ ማስታወሻዎች (${count})`,
    colEventRule: 'ዝግጅት እና የማስታወሻ ህግ',
    colNextOccurrence: 'ቀጣይ ቀን',
    colCountdown: 'ቀሪ ጊዜ',
    colActions: 'እርምጃዎች',
    noRemindersYet: 'እስካሁን ምንም ማስታወሻ አልተቀመጠም።',
    createFirstReminder: 'የመጀመሪያ ማስታወሻዎን ይፍጠሩ',
    sourceHoliday: 'በዓል',
    sourceCustom: 'የግል ቀን',
    notifyPrefix: 'አስታውስ፦',
    repeatsYearly: 'በየዓመቱ ይደገማል',

    // Modal
    editReminder: 'ማስታወሻ አስተካክል',
    ethiopianHoliday: 'የኢትዮጵያ በዓል',
    customDate: 'የግል ቀን',
    holidayField: 'በዓል',
    reminderTitleField: 'የማስታወሻ ርዕስ',
    reminderTitlePlaceholder: 'ምሳሌ፦ የቤተሰብ ልደት፣ ጋብቻ፣ መታሰቢያ',
    ethMonthField: 'የኢትዮጵያ ወር',
    repeatYearlyLabel: 'በየዓመቱ በዚህ የኢትዮጵያ ወር እና ቀን ይደገም',
    notifyMeField: 'መቼ ያስታውስ?',
    noteOptionalField: 'ተጨማሪ ማስታወሻ (አማራጭ)',
    notePlaceholder: 'የዝግጅት ዝርዝሮችን እዚህ ይጻፉ...',
    cancel: 'ሰርዝ',
    saveChanges: 'ለውጦችን አስቀምጥ',
    saveReminder: 'ማስታወሻ አስቀምጥ',

    // Toasts
    toastNotifEnabled: 'የአሳሽ ማስታወቂያዎች ነቅተዋል',
    toastNotifEnabledWithCount: (n: number) => `ማስታወቂያዎች ነቅተዋል · ${n} ማሳወቂያ ተልኳል`,
    toastReminderUpdated: 'ማስታወሻ ተዘምኗል',
    toastReminderSaved: (t: string) => `ማስታወሻ ተቀምጧል፦ ${t}`,
    toastReminderPaused: (t: string) => `ማስታወሻ ቆሟል፦ ${t}`,
    toastReminderEnabled: (t: string) => `ማስታወሻ ነቅቷል፦ ${t}`,
    toastReminderDeleted: 'ማስታወሻ ተሰርዟል',
    toastAlreadySaved: 'ቀድሞውኑ በታሪክ ውስጥ ተቀምጧል',
    toastDateSaved: (d: string) => `${d} ተቀምጧል`,
    toastHistoryCleared: 'የታሪክ ዝርዝር ጸድቷል',
  },
} as const;
