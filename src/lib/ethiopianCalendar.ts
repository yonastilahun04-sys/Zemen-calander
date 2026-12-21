export interface EthDate {
  year: number;
  month: number; // 1–13 (13 = Pagume)
  day: number; // 1–30 (1–5 or 1–6 for Pagume)
}

export interface GregDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

export interface MonthMeta {
  number: number;
  english: string;
  amharic: string;
  translit: string;
  seasonEn: string;
  seasonAm: string;
  approxGregorian: string;
}

export interface WeekdayMeta {
  index: number; // 0 = Sunday ... 6 = Saturday
  english: string;
  shortEn: string;
  amharic: string;
  shortAm: string;
}

export interface EthiopianTime {
  hour: number; // 1–12
  minute: number;
  second: number;
  periodEn: string;
  periodAm: string;
  formatted: string;
  formattedWithSeconds: string;
  formattedGeez: string;
}

// Meskerem 1, Year 1 (Ethiopian) = JDN 1724221 (Aug 29, 8 CE Julian).
// Using the classic Beyene/Berhanu offset 1723856 + 365 gives 1724221.
const ETHIOPIC_EPOCH = 1723856;

export const ETHIOPIAN_MONTHS: MonthMeta[] = [
  { number: 1, english: 'Meskerem', amharic: 'መስከረም', translit: 'Mäskäräm', seasonEn: 'Tsedey (Spring)', seasonAm: 'ጸደይ', approxGregorian: 'Sep – Oct' },
  { number: 2, english: 'Tikimt', amharic: 'ጥቅምት', translit: 'Ṭəqəmt', seasonEn: 'Tsedey (Spring)', seasonAm: 'ጸደይ', approxGregorian: 'Oct – Nov' },
  { number: 3, english: 'Hidar', amharic: 'ኅዳር', translit: 'Ḫədar', seasonEn: 'Tsedey (Spring)', seasonAm: 'ጸደይ', approxGregorian: 'Nov – Dec' },
  { number: 4, english: 'Tahsas', amharic: 'ታኅሣሥ', translit: 'Taḫśaś', seasonEn: 'Bega (Dry)', seasonAm: 'በጋ', approxGregorian: 'Dec – Jan' },
  { number: 5, english: 'Tir', amharic: 'ጥር', translit: 'Ṭər', seasonEn: 'Bega (Dry)', seasonAm: 'በጋ', approxGregorian: 'Jan – Feb' },
  { number: 6, english: 'Yekatit', amharic: 'የካቲት', translit: 'Yäkatit', seasonEn: 'Bega (Dry)', seasonAm: 'በጋ', approxGregorian: 'Feb – Mar' },
  { number: 7, english: 'Megabit', amharic: 'መጋቢት', translit: 'Mägabit', seasonEn: 'Belg (Short Rains)', seasonAm: 'በልግ', approxGregorian: 'Mar – Apr' },
  { number: 8, english: 'Miyazya', amharic: 'ሚያዝያ', translit: 'Miyazya', seasonEn: 'Belg (Short Rains)', seasonAm: 'በልግ', approxGregorian: 'Apr – May' },
  { number: 9, english: 'Ginbot', amharic: 'ግንቦት', translit: 'Gənbot', seasonEn: 'Belg (Short Rains)', seasonAm: 'በልግ', approxGregorian: 'May – Jun' },
  { number: 10, english: 'Sene', amharic: 'ሰኔ', translit: 'Säne', seasonEn: 'Kiremt (Rainy)', seasonAm: 'ክረምት', approxGregorian: 'Jun – Jul' },
  { number: 11, english: 'Hamle', amharic: 'ሐምሌ', translit: 'Ḥamle', seasonEn: 'Kiremt (Rainy)', seasonAm: 'ክረምት', approxGregorian: 'Jul – Aug' },
  { number: 12, english: 'Nehase', amharic: 'ነሐሴ', translit: 'Nähase', seasonEn: 'Kiremt (Rainy)', seasonAm: 'ክረምት', approxGregorian: 'Aug – Sep' },
  { number: 13, english: 'Pagume', amharic: 'ጳጉሜ', translit: 'Ṗagume', seasonEn: 'Intercalary', seasonAm: 'ተጨማሪ', approxGregorian: 'Sep 6 – 10/11' },
];

export const GREGORIAN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const GREGORIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const WEEKDAYS: WeekdayMeta[] = [
  { index: 0, english: 'Sunday', shortEn: 'Sun', amharic: 'እሑድ', shortAm: 'እሑድ' },
  { index: 1, english: 'Monday', shortEn: 'Mon', amharic: 'ሰኞ', shortAm: 'ሰኞ' },
  { index: 2, english: 'Tuesday', shortEn: 'Tue', amharic: 'ማክሰኞ', shortAm: 'ማክሰ' },
  { index: 3, english: 'Wednesday', shortEn: 'Wed', amharic: 'ረቡዕ', shortAm: 'ረቡዕ' },
  { index: 4, english: 'Thursday', shortEn: 'Thu', amharic: 'ሐሙስ', shortAm: 'ሐሙስ' },
  { index: 5, english: 'Friday', shortEn: 'Fri', amharic: 'ዓርብ', shortAm: 'ዓርብ' },
  { index: 6, english: 'Saturday', shortEn: 'Sat', amharic: 'ቅዳሜ', shortAm: 'ቅዳሜ' },
];

const EVANGELISTS = [
  { english: 'Yohannes (John)', amharic: 'ዮሐንስ' },
  { english: 'Matewos (Matthew)', amharic: 'ማቴዎስ' },
  { english: 'Markos (Mark)', amharic: 'ማርቆስ' },
  { english: 'Lukas (Luke)', amharic: 'ሉቃስ' },
];

export function isEthiopianLeapYear(ethYear: number): boolean {
  // Years where Pagume has 6 days satisfy (ethYear + 1) % 4 === 0, i.e., Lukas (remainder 3 mod 4)
  return ((ethYear % 4) + 4) % 4 === 3;
}

export function isGregorianLeapYear(gregYear: number): boolean {
  return (gregYear % 4 === 0 && gregYear % 100 !== 0) || gregYear % 400 === 0;
}

export function getEthiopianDaysInMonth(ethYear: number, ethMonth: number): number {
  if (ethMonth < 1 || ethMonth > 13) return 30;
  if (ethMonth === 13) return isEthiopianLeapYear(ethYear) ? 6 : 5;
  return 30;
}

export function getGregorianDaysInMonth(gregYear: number, gregMonth: number): number {
  return new Date(Date.UTC(gregYear, gregMonth, 0)).getUTCDate();
}

export function getEvangelist(ethYear: number): { english: string; amharic: string } {
  const idx = (((ethYear + 5500) % 4) + 4) % 4;
  return EVANGELISTS[idx];
}

export function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function jdnToGregorian(jdn: number): GregDate {
  const f =
    jdn +
    1401 +
    Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) -
    38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const day = Math.floor((h % 153) / 5) + 1;
  const month = ((Math.floor(h / 153) + 2) % 12) + 1;
  const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  return { year, month, day };
}

export function ethiopianToJDN(year: number, month: number, day: number): number {
  return (
    ETHIOPIC_EPOCH +
    365 +
    365 * (year - 1) +
    Math.floor(year / 4) +
    30 * month +
    day -
    31
  );
}

export function jdnToEthiopian(jdn: number): EthDate {
  const r = (((jdn - ETHIOPIC_EPOCH) % 1461) + 1461) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETHIOPIC_EPOCH) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

export function ethiopianToGregorian(eth: EthDate): GregDate {
  return jdnToGregorian(ethiopianToJDN(eth.year, eth.month, eth.day));
}

export function gregorianToEthiopian(greg: GregDate): EthDate {
  return jdnToEthiopian(gregorianToJDN(greg.year, greg.month, greg.day));
}

export function getWeekdayFromJDN(jdn: number): WeekdayMeta {
  // JDN 0 was Monday; (jdn + 1) % 7 yields 0=Sunday ... 6=Saturday
  const idx = (((jdn + 1) % 7) + 7) % 7;
  return WEEKDAYS[idx];
}

export function getWeekdayFromGreg(greg: GregDate): WeekdayMeta {
  return getWeekdayFromJDN(gregorianToJDN(greg.year, greg.month, greg.day));
}

export function getWeekdayFromEth(eth: EthDate): WeekdayMeta {
  return getWeekdayFromJDN(ethiopianToJDN(eth.year, eth.month, eth.day));
}

export function addDaysToEth(eth: EthDate, days: number): EthDate {
  return jdnToEthiopian(ethiopianToJDN(eth.year, eth.month, eth.day) + days);
}

export function addDaysToGreg(greg: GregDate, days: number): GregDate {
  return jdnToGregorian(gregorianToJDN(greg.year, greg.month, greg.day) + days);
}

export function diffDaysGreg(a: GregDate, b: GregDate): number {
  return gregorianToJDN(b.year, b.month, b.day) - gregorianToJDN(a.year, a.month, a.day);
}

export function getTodayGreg(): GregDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function getTodayEth(): EthDate {
  return gregorianToEthiopian(getTodayGreg());
}

export function toISODate(greg: GregDate): string {
  const y = String(greg.year).padStart(4, '0');
  const m = String(greg.month).padStart(2, '0');
  const d = String(greg.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): GregDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  const maxDay = getGregorianDaysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function formatGregDate(greg: GregDate, short = false): string {
  const m = short ? GREGORIAN_MONTHS_SHORT[greg.month - 1] : GREGORIAN_MONTHS[greg.month - 1];
  return `${m} ${greg.day}, ${greg.year}`;
}

export function formatEthDate(
  eth: EthDate,
  opts?: { amharic?: boolean; geez?: boolean; includeSuffix?: boolean }
): string {
  const meta = ETHIOPIAN_MONTHS[eth.month - 1];
  const dayStr = opts?.geez ? toGeezNumber(eth.day) : String(eth.day);
  const yearStr = opts?.geez ? toGeezNumber(eth.year) : String(eth.year);
  if (opts?.amharic) {
    return `${meta.amharic} ${dayStr}, ${yearStr}${opts?.includeSuffix ? ' ዓ.ም' : ''}`;
  }
  return `${meta.english} ${dayStr}, ${yearStr}${opts?.includeSuffix ? ' E.C.' : ''}`;
}

export function getEthDayOfYear(eth: EthDate): number {
  return (eth.month - 1) * 30 + eth.day;
}

export function getGregDayOfYear(greg: GregDate): number {
  const start = gregorianToJDN(greg.year, 1, 1);
  const current = gregorianToJDN(greg.year, greg.month, greg.day);
  return current - start + 1;
}

export function clampEthDate(eth: EthDate): EthDate {
  const month = Math.min(13, Math.max(1, eth.month));
  const maxDay = getEthiopianDaysInMonth(eth.year, month);
  const day = Math.min(maxDay, Math.max(1, eth.day));
  return { year: eth.year, month, day };
}

export function toGeezNumber(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return String(num);
  const n = Math.floor(num);

  const ones = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
  const tens = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'];

  const twoDigits = (x: number): string => tens[Math.floor(x / 10)] + ones[x % 10];

  if (n < 100) return twoDigits(n);

  const convert = (val: number): string => {
    if (val === 0) return '';
    if (val < 100) return twoDigits(val);
    if (val < 10000) {
      const hundreds = Math.floor(val / 100);
      const rest = val % 100;
      const prefix = hundreds === 1 ? '' : twoDigits(hundreds);
      return `${prefix}፻${rest > 0 ? twoDigits(rest) : ''}`;
    }
    const myriads = Math.floor(val / 10000);
    const rest = val % 10000;
    const prefix = myriads === 1 ? '' : convert(myriads);
    return `${prefix}፼${rest > 0 ? convert(rest) : ''}`;
  };

  return convert(n);
}

/**
 * Ethiopian Bahire Hasab (Computus) calculation for the Fast of Nineveh (Tsome Nenewe)
 * Returns the EthDate of Nineveh in the given Ethiopian year.
 */
export function getNinevehDate(ethYear: number): EthDate {
  const ameteAlem = ethYear + 5500;
  const medeb = ameteAlem % 19;
  const wenber = medeb === 0 ? 18 : medeb - 1;
  const abektie = (wenber * 11) % 30;
  const metkie = abektie === 0 ? 30 : 30 - abektie;

  // Beale Metkie falls in Meskerem if metkie > 14, else Tikimt
  const bealeMetkieMonth = metkie > 14 ? 1 : 2;
  const bealeMetkieDay = metkie;
  const bealeMetkieJDN = ethiopianToJDN(ethYear, bealeMetkieMonth, bealeMetkieDay);

  // Day of week index: Saturday = 0, Sunday = 1, ..., Friday = 6 (traditional Tewsak map)
  // Weekday from JDN: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  const jsWeekday = getWeekdayFromJDN(bealeMetkieJDN).index;
  const tewsakByJsWeekday: Record<number, number> = {
    6: 8, // Saturday
    0: 7, // Sunday
    1: 6, // Monday
    2: 5, // Tuesday
    3: 4, // Wednesday
    4: 3, // Thursday
    5: 2, // Friday
  };
  const tewsak = tewsakByJsWeekday[jsWeekday];
  const mebajaHamer = metkie + tewsak;

  // Nineveh always starts in Tir (month 5) or Yekatit (month 6)
  // If Beale Metkie is in Meskerem AND mebajaHamer <= 30, Nineveh is in Tir; otherwise Yekatit (add 30 if > 30).
  const offsetDays = mebajaHamer;
  const tirStartJDN = ethiopianToJDN(ethYear, 5, 1);

  if (bealeMetkieMonth === 1) {
    // Wait: if Mebaja Hamer > 30, it wraps to Yekatit (day = mebajaHamer - 30)
    return jdnToEthiopian(tirStartJDN + offsetDays - 1);
  }
  // Beale Metkie in Tikimt -> Nineveh is always in Yekatit
  return jdnToEthiopian(ethiopianToJDN(ethYear, 6, 1) + ((mebajaHamer - 1) % 30));
}

export function getFasikaDate(ethYear: number): EthDate {
  return addDaysToEth(getNinevehDate(ethYear), 69);
}

/**
 * Converts a 24-hour standard time (hours 0-23, minutes 0-59) to Ethiopian 12-hour clock time.
 * In Ethiopian time, 6:00 AM standard is 12:00 (0:00), 7:00 AM is 1:00 Morning, 12:00 PM is 6:00 Day,
 * 6:00 PM is 12:00 Evening, 7:00 PM is 1:00 Night, 12:00 AM is 6:00 Late Night.
 */
export function toEthiopianTime(hour24: number, minute: number, second = 0): EthiopianTime {
  const normalizedH = ((hour24 % 24) + 24) % 24;
  const shifted = (normalizedH + 18) % 12;
  const ethHour = shifted === 0 ? 12 : shifted;

  let periodEn = 'Day';
  let periodAm = 'ቀን';
  if (normalizedH >= 0 && normalizedH < 4) {
    periodEn = 'Late Night';
    periodAm = 'ሌሊት';
  } else if (normalizedH >= 4 && normalizedH < 6) {
    periodEn = 'Dawn';
    periodAm = 'ንጋት';
  } else if (normalizedH >= 6 && normalizedH < 12) {
    periodEn = 'Morning';
    periodAm = 'ጠዋት';
  } else if (normalizedH >= 12 && normalizedH < 15) {
    periodEn = 'Midday';
    periodAm = 'ቀን';
  } else if (normalizedH >= 15 && normalizedH < 18) {
    periodEn = 'Afternoon';
    periodAm = 'ከሰዓት';
  } else if (normalizedH >= 18 && normalizedH < 21) {
    periodEn = 'Evening';
    periodAm = 'ምሽት';
  } else {
    periodEn = 'Night';
    periodAm = 'ማታ';
  }

  const minStr = String(minute).padStart(2, '0');
  const secStr = String(second).padStart(2, '0');
  return {
    hour: ethHour,
    minute,
    second,
    periodEn,
    periodAm,
    formatted: `${ethHour}:${minStr}`,
    formattedWithSeconds: `${ethHour}:${minStr}:${secStr}`,
    formattedGeez: `${toGeezNumber(ethHour)}:${minute === 0 ? '00' : toGeezNumber(minute)}`,
  };
}

export function fromEthiopianTime(ethHour: number, minute: number, isNightCycle: boolean): { hour24: number; minute: number } {
  // Day cycle: 6:00 AM (eth 12) -> 5:59 PM (eth 11)
  // Night cycle: 6:00 PM (eth 12) -> 5:59 AM (eth 11)
  const h = ethHour === 12 ? 0 : ethHour;
  const hour24 = isNightCycle ? (18 + h) % 24 : 6 + h;
  return { hour24, minute };
}
