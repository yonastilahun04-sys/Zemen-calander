import {
  EthDate,
  GregDate,
  addDaysToEth,
  diffDaysGreg,
  ethiopianToGregorian,
  getNinevehDate,
  getTodayGreg,
  getWeekdayFromEth,
  getWeekdayFromGreg,
  gregorianToEthiopian,
  gregorianToJDN,
  jdnToGregorian,
  toISODate,
} from './ethiopianCalendar';

export type HolidayCategory = 'national' | 'religious' | 'cultural' | 'fasting';

export interface EthiopianHoliday {
  id: string; // stable slug across years (e.g., 'enkutatash', 'genna', 'fasika')
  key: string; // unique per year instance
  nameEn: string;
  nameAm: string;
  ethDate: EthDate;
  gregDate: GregDate;
  isoDate: string;
  category: HolidayCategory;
  isPublicHoliday: boolean;
  isMovable: boolean;
  description: string;
  traditionNote?: string;
}

const ISLAMIC_EVENTS: Array<{
  id: string;
  hijriMonth: number;
  hijriDay: number;
  nameEn: string;
  nameAm: string;
  description: string;
  traditionNote: string;
}> = [
  {
    id: 'eid-al-fitr',
    hijriMonth: 10,
    hijriDay: 1,
    nameEn: 'Eid al-Fitr (Id Al Fater)',
    nameAm: 'ኢድ አል ፈጥር',
    description: 'Marks the end of Ramadan with communal morning prayers, charitable giving, and family gatherings.',
    traditionNote: 'Lunar Hijri date calculated astronomically; local moon sighting may shift observance by 1 day.',
  },
  {
    id: 'eid-al-adha',
    hijriMonth: 12,
    hijriDay: 10,
    nameEn: 'Eid al-Adha (Arafa)',
    nameAm: 'ኢድ አል አድሐ (ዓረፋ)',
    description: 'Feast of Sacrifice commemorating Prophet Ibrahim’s devotion, observed with prayer and sharing meals.',
    traditionNote: 'Lunar Hijri date calculated astronomically; local moon sighting may shift observance by 1 day.',
  },
  {
    id: 'mawlid',
    hijriMonth: 3,
    hijriDay: 12,
    nameEn: 'Mawlid (Prophet’s Birthday)',
    nameAm: 'መውሊድ',
    description: 'Commemorates the birth of the Prophet Muhammad with recitations, community prayers, and gatherings.',
    traditionNote: 'Lunar Hijri date calculated astronomically; local moon sighting may shift observance by 1 day.',
  },
];

function getIslamicHolidaysForEthYear(ethYear: number): EthiopianHoliday[] {
  const startGreg = ethiopianToGregorian({ year: ethYear, month: 1, day: 1 });
  const endGreg = ethiopianToGregorian({ year: ethYear + 1, month: 1, day: 1 });
  const startJDN = gregorianToJDN(startGreg.year, startGreg.month, startGreg.day);
  const endJDN = gregorianToJDN(endGreg.year, endGreg.month, endGreg.day) - 1;

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return [];
  }

  const results: EthiopianHoliday[] = [];
  for (let jdn = startJDN; jdn <= endJDN; jdn++) {
    const g = jdnToGregorian(jdn);
    const utcDate = new Date(Date.UTC(g.year, g.month - 1, g.day, 12, 0, 0));
    const parts = formatter.formatToParts(utcDate);
    const hMonth = Number(parts.find((p) => p.type === 'month')?.value);
    const hDay = Number(parts.find((p) => p.type === 'day')?.value);
    if (!hMonth || !hDay) continue;

    for (const ev of ISLAMIC_EVENTS) {
      if (ev.hijriMonth === hMonth && ev.hijriDay === hDay) {
        const ethDate = gregorianToEthiopian(g);
        results.push({
          id: ev.id,
          key: `${ev.id}-${ethYear}-${toISODate(g)}`,
          nameEn: ev.nameEn,
          nameAm: ev.nameAm,
          ethDate,
          gregDate: g,
          isoDate: toISODate(g),
          category: 'religious',
          isPublicHoliday: true,
          isMovable: true,
          description: ev.description,
          traditionNote: ev.traditionNote,
        });
      }
    }
  }
  return results;
}

export function getHolidaysForEthiopianYear(ethYear: number): EthiopianHoliday[] {
  const list: EthiopianHoliday[] = [];

  const pushHoliday = (
    id: string,
    nameEn: string,
    nameAm: string,
    ethDate: EthDate,
    category: HolidayCategory,
    isPublicHoliday: boolean,
    isMovable: boolean,
    description: string,
    traditionNote?: string
  ) => {
    const gregDate = ethiopianToGregorian(ethDate);
    list.push({
      id,
      key: `${id}-${ethYear}`,
      nameEn,
      nameAm,
      ethDate,
      gregDate,
      isoDate: toISODate(gregDate),
      category,
      isPublicHoliday,
      isMovable,
      description,
      traditionNote,
    });
  };

  // Fixed National, Religious & Cultural Holidays
  pushHoliday(
    'enkutatash',
    'Enkutatash (Ethiopian New Year)',
    'እንቁጣጣሽ',
    { year: ethYear, month: 1, day: 1 },
    'national',
    true,
    false,
    'Celebrates the start of the Ethiopian New Year and the end of the rainy season as yellow Adey Abeba daisies bloom.',
    'Falls on September 11 (or September 12 in the year following Pagume 6).'
  );

  pushHoliday(
    'meskel',
    'Meskel (Finding of the True Cross)',
    'መስቀል',
    { year: ethYear, month: 1, day: 17 },
    'religious',
    true,
    false,
    'Major Orthodox Christian festival marked by the lighting of the Demera bonfire in public squares across Ethiopia.',
    'Demera bonfire eve is held on Meskerem 16.'
  );

  // Irreecha (Hora Finfinne) falls on the first Saturday/Sunday following Meskel (traditionally first weekend after Meskel)
  const meskelDate: EthDate = { year: ethYear, month: 1, day: 17 };
  const meskelWeekday = getWeekdayFromEth(meskelDate).index; // 0=Sun..6=Sat
  const daysToNextSunday = meskelWeekday === 0 ? 7 : 7 - meskelWeekday;
  // Wait: if Meskel is late in the week (e.g. Fri/Sat), Irreecha Hora Finfinne is typically the following Saturday and Hora Arsadi Sunday.
  // We list Hora Arsadi (the primary Sunday thanksgiving gathering).
  const irreechaDate = addDaysToEth(meskelDate, daysToNextSunday);
  pushHoliday(
    'irreecha',
    'Irreecha (Oromo Thanksgiving)',
    'ኢሬቻ',
    irreechaDate,
    'cultural',
    false,
    true,
    'Traditional Oromo thanksgiving festival welcoming the bright spring season (Birraa) with songs and green grass offerings.',
    'Traditionally observed on the Sunday following Meskel (Hora Arsadi in Bishoftu; Hora Finfinne the day prior).'
  );

  // In Zemene Yohannes (ethYear % 4 === 0, right after Pagume 6), Genna is observed on Tahsas 28 (Jan 7 Gregorian)
  const gennaDay = ((ethYear % 4) + 4) % 4 === 0 ? 28 : 29;
  pushHoliday(
    'genna',
    'Genna (Ethiopian Christmas)',
    'ገና',
    { year: ethYear, month: 4, day: gennaDay },
    'religious',
    true,
    false,
    'Celebrates the birth of Jesus Christ following the 43-day Advent fast (Tsome Nebiyat) with all-night church services and traditional Ye-Genna hockey.',
    gennaDay === 28
      ? 'Observed on Tahsas 28 in Zemene Yohannes so it remains on January 7.'
      : 'Observed on Tahsas 29 (January 7).'
  );

  pushHoliday(
    'timkat',
    'Timkat (Ethiopian Epiphany)',
    'ጥምቀት',
    { year: ethYear, month: 5, day: 11 },
    'religious',
    true,
    false,
    'UNESCO-recognized festival commemorating the baptism of Jesus in the Jordan River with Tabot processions and ceremonial water blessings.',
    'Ketera (eve procession) takes place on Tir 10.'
  );

  pushHoliday(
    'adwa',
    'Victory of Adwa Day',
    'የዓድዋ ድል በዓል',
    { year: ethYear, month: 6, day: 23 },
    'national',
    true,
    false,
    'Commemorates Ethiopia’s historic victory at the Battle of Adwa in 1896, defending national sovereignty.',
    'Observed every year on Yekatit 23 (March 2, or March 1 in Gregorian leap years).'
  );

  pushHoliday(
    'workers-day',
    'International Workers’ Day',
    'የላብአደሮች ቀን',
    { year: ethYear, month: 8, day: 23 },
    'national',
    true,
    false,
    'Honors the contributions and rights of workers worldwide.',
    'Always falls on Miyazya 23 (May 1).'
  );

  pushHoliday(
    'patriots-day',
    'Patriots’ Victory Day',
    'የአርበኞች ቀን',
    { year: ethYear, month: 8, day: 27 },
    'national',
    true,
    false,
    'Marks the 1941 liberation of Addis Ababa and honors the Ethiopian resistance fighters.',
    'Always falls on Miyazya 27 (May 5).'
  );

  pushHoliday(
    'ginbot-20',
    'Ginbot 20 (Downfall of the Derg)',
    'ግንቦት 20',
    { year: ethYear, month: 9, day: 20 },
    'national',
    false,
    false,
    'Commemorates the end of the Derg regime in 1991 (1983 E.C.).',
    'Falls on May 28.'
  );

  pushHoliday(
    'buhe',
    'Buhe (Transfiguration)',
    'ቡሄ',
    { year: ethYear, month: 12, day: 13 },
    'cultural',
    false,
    false,
    'Celebrated with neighborhood chibo torches, freshly baked mulmul bread, and children singing Hoya Hoye.',
    'Falls on August 19.'
  );

  // Movable Ethiopian Orthodox Holidays & Fasts (Bahire Hasab)
  const nineveh = getNinevehDate(ethYear);
  pushHoliday(
    'nineveh',
    'Fast of Nineveh (Tsome Nenewe)',
    'ጾመ ነነዌ',
    nineveh,
    'fasting',
    false,
    true,
    'Three-day fast commemorating the repentance of the people of Nineveh; anchors all movable Orthodox holidays for the year.'
  );

  pushHoliday(
    'abiy-tsom',
    'Abiy Tsom (Great Lent Begins)',
    'ዓቢይ ጾም',
    addDaysToEth(nineveh, 14),
    'fasting',
    false,
    true,
    'Start of the 55-day Great Lent fast leading up to Fasika (Easter).'
  );

  pushHoliday(
    'debre-zeit',
    'Debre Zeit (Mid-Lent)',
    'ደብረ ዘይት',
    addDaysToEth(nineveh, 41),
    'fasting',
    false,
    true,
    'Fourth Sunday of Great Lent recalling Christ’s teaching on the Mount of Olives.'
  );

  pushHoliday(
    'hosanna',
    'Hosanna (Palm Sunday)',
    'ሆሣዕና',
    addDaysToEth(nineveh, 62),
    'religious',
    false,
    true,
    'Celebrates Jesus’ triumphal entry into Jerusalem with blessed palm branches.'
  );

  pushHoliday(
    'siklet',
    'Siklet (Good Friday)',
    'ስቅለት',
    addDaysToEth(nineveh, 67),
    'religious',
    true,
    true,
    'Solemn day of prayer, chanting, and prostrations commemorating the crucifixion.',
    'Public holiday observed two days before Fasika.'
  );

  pushHoliday(
    'fasika',
    'Fasika (Ethiopian Easter)',
    'ፋሲካ',
    addDaysToEth(nineveh, 69),
    'religious',
    true,
    true,
    'The joyous pinnacle of the Ethiopian Orthodox calendar, breaking the 55-day fast with midnight liturgy and festive doro wat meals.',
    'Calculated using the traditional Bahire Hasab computus.'
  );

  pushHoliday(
    'erget',
    'Erget (Ascension Day)',
    'ዕርገት',
    addDaysToEth(nineveh, 108),
    'religious',
    false,
    true,
    'Commemorates the Ascension of Jesus 40 days after Fasika.'
  );

  pushHoliday(
    'peraklitos',
    'Peraklitos (Pentecost)',
    'ጰራቅሊጦስ',
    addDaysToEth(nineveh, 118),
    'religious',
    false,
    true,
    'Marks the descent of the Holy Spirit 50 days after Fasika.'
  );

  // Islamic Holidays (computed dynamically via Hijri calendar)
  list.push(...getIslamicHolidaysForEthYear(ethYear));

  // Sort chronologically by Gregorian JDN
  list.sort(
    (a, b) =>
      gregorianToJDN(a.gregDate.year, a.gregDate.month, a.gregDate.day) -
      gregorianToJDN(b.gregDate.year, b.gregDate.month, b.gregDate.day)
  );

  return list;
}

export function getHolidaysForGregorianYearRange(ethYear: number): EthiopianHoliday[] {
  return getHolidaysForEthiopianYear(ethYear);
}

export function getHolidaysOnDate(ethDate: EthDate): EthiopianHoliday[] {
  return getHolidaysForEthiopianYear(ethDate.year).filter(
    (h) => h.ethDate.month === ethDate.month && h.ethDate.day === ethDate.day
  );
}

export function getUpcomingHolidays(fromGreg?: GregDate, limit = 12): Array<EthiopianHoliday & { daysUntil: number }> {
  const base = fromGreg ?? getTodayGreg();
  const baseEth = gregorianToEthiopian(base);
  const candidates = [
    ...getHolidaysForEthiopianYear(baseEth.year),
    ...getHolidaysForEthiopianYear(baseEth.year + 1),
  ];

  const withCountdown = candidates
    .map((h) => ({
      ...h,
      daysUntil: diffDaysGreg(base, h.gregDate),
    }))
    .filter((h) => h.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  // Deduplicate by holiday id+isoDate
  const seen = new Set<string>();
  const unique: Array<EthiopianHoliday & { daysUntil: number }> = [];
  for (const h of withCountdown) {
    const k = `${h.id}-${h.isoDate}`;
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(h);
    }
    if (unique.length >= limit) break;
  }
  return unique;
}

export function getWeekdayLabel(greg: GregDate): string {
  return getWeekdayFromGreg(greg).english;
}

export const HOLIDAY_CATEGORY_LABELS: Record<HolidayCategory, string> = {
  national: 'National',
  religious: 'Religious',
  cultural: 'Cultural',
  fasting: 'Fasting',
};
