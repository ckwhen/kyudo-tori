import dayjs from 'dayjs';
import {
  getCurrentUTCDate,
  getDateByTimezone,
  JST_TIMEZONE,
} from '@/shared/utils/date';
import type { ShinsaData } from './types';

const DATE_FORMAT = 'YYYY-MM-DD';
const REMINDER_DAYS = 60;
const ICS_LINE_MAX_BYTES = 75;

type Translate = (key: string, values?: Record<string, string>) => string;

type CalendarTexts = {
  locale: string;
  siteUrl?: string;
  tCard: Translate;
  tParams: Translate;
};

export type CalendarEvent = {
  uid: string;
  title: string;
  location: string;
  description: string;
  url: string | null;
  startDate: string;
  endDate: string;
  hasReminder: boolean;
};

function getTodayInJapan(): string {
  return getCurrentUTCDate().tz(JST_TIMEZONE).format(DATE_FORMAT);
}

// 資料只有日期沒有時間，直接取日期文字，不做時區換算，避免跨時區變成前後一天
function getEventDate(startAt: string | null): string | null {
  return startAt ? startAt.slice(0, 10) : null;
}

function addDays(date: string, days: number): string {
  return dayjs.utc(date).add(days, 'day').format(DATE_FORMAT);
}

export function canAddToCalendar(startAt: string | null): boolean {
  const date = getEventDate(startAt);

  return date !== null && date >= getTodayInJapan();
}

export function buildCalendarEvent(
  shinsa: ShinsaData,
  { locale, siteUrl, tCard, tParams }: CalendarTexts
): CalendarEvent | null {
  const startDate = getEventDate(shinsa.startAt);
  if (!startDate) return null;

  const { federation, kyudojo, ranks, note, sourceUrl, sourcePageUrl, updatedAt } = shinsa;
  const prefectureCode = federation?.prefecture?.code;
  const prefectureName = prefectureCode ? `${tParams(`prefectures.${prefectureCode}`)} ` : '';
  const sitePageUrl = siteUrl
    ? `${siteUrl}/${locale}${prefectureCode ? `?prefectures=${prefectureCode}` : ''}`
    : null;

  const officialLines = [
    sourcePageUrl && tCard('calendar.official_page', { url: sourcePageUrl }),
    sourceUrl && tCard('calendar.official_pdf', { url: sourceUrl }),
  ].filter(Boolean);

  const description = [
    tCard('calendar.start_time_notice'),
    tCard(`info_stage.${shinsa.infoStage >= 1 ? 'youkou_published' : 'outline'}`),
    ranks.length > 0 && tCard('calendar.ranks', {
      ranks: ranks.map((rank) => tParams(`ranks.${rank.code}`)).join(tCard('calendar.rank_separator'))
    }),
    note?.trim(),
    ...(officialLines.length > 0
      ? officialLines
      : [ tCard('calendar.no_official_link'), sitePageUrl ]),
    updatedAt && tCard('calendar.updated_at', {
      date: getDateByTimezone(updatedAt, JST_TIMEZONE).format(DATE_FORMAT)
    }),
    tCard('calendar.snapshot_notice'),
  ].filter(Boolean).join('\n');

  return {
    uid: `${shinsa.id}@kyudo-tori`,
    title: `${tCard('calendar.title_prefix')}${prefectureName}${shinsa.name}`,
    location: kyudojo
      ? [ kyudojo.name, kyudojo.address ].filter(Boolean).join(' ')
      : (shinsa.location ?? ''),
    description,
    url: sourcePageUrl || sourceUrl || sitePageUrl,
    startDate,
    // 全天事件的結束日不包含在內，所以是隔天
    endDate: addDays(startDate, 1),
    hasReminder: addDays(startDate, -REMINDER_DAYS) >= getTodayInJapan(),
  };
}

function toCompactDate(date: string): string {
  return date.replaceAll('-', '');
}

export function buildGoogleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toCompactDate(event.startDate)}/${toCompactDate(event.endDate)}`,
    details: event.description,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params}`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

// .ics 每行最多 75 位元組，續行以空格開頭；逐字切割，不會切斷中日文字
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = '';
  let lineBytes = 0;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;

    if (lineBytes + charBytes > ICS_LINE_MAX_BYTES) {
      folded += '\r\n ';
      lineBytes = 1;
    }

    folded += char;
    lineBytes += charBytes;
  }

  return folded;
}

export function buildIcs(event: CalendarEvent): string {
  const title = escapeIcsText(event.title);
  // 60 天前的早上 9 點：從當天 00:00 往回推 59 天又 15 小時
  const reminder = event.hasReminder ? [
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title}`,
    `TRIGGER:-P${REMINDER_DAYS - 1}DT15H`,
    'END:VALARM',
  ] : [];

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kyudo Tori//Shinsa Calendar//EN',
    'BEGIN:VEVENT',
    `UID:${event.uid}`,
    `DTSTAMP:${getCurrentUTCDate().format('YYYYMMDD[T]HHmmss[Z]')}`,
    `DTSTART;VALUE=DATE:${toCompactDate(event.startDate)}`,
    `DTEND;VALUE=DATE:${toCompactDate(event.endDate)}`,
    `SUMMARY:${title}`,
    ...(event.location ? [ `LOCATION:${escapeIcsText(event.location)}` ] : []),
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    ...(event.url ? [ `URL:${event.url}` ] : []),
    ...reminder,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.map((line) => `${foldIcsLine(line)}\r\n`).join('');
}
