import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export const DEFAULT_DATE_TEXT = '--';
export const UTC_TIMEZONE = 'Etc/UTC';
export const JST_TIMEZONE = 'Asia/Tokyo';
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';
export const DATE_FORMAT = 'YYYY-MM-DD';

const formatter = new Intl.DateTimeFormat('en', { month: 'long' });
export const MONTH_KEYS = Array.from({ length: 12 }, (_, i) => (
  formatter.format(new Date(0, i)).toLocaleLowerCase()
));

export function getCurrentUTCDate(): dayjs.Dayjs {
  return dayjs.utc();
}

export function getTodayInJapan(): string {
  return getCurrentUTCDate().tz(JST_TIMEZONE).format(DATE_FORMAT);
}

export function getDateByTimezone(
  date: dayjs.ConfigType,
  timezone: string,
  format: string = DATETIME_FORMAT,
): dayjs.Dayjs {
  return dayjs.utc(date, format).tz(timezone);
}
