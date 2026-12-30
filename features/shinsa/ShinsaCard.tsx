import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { CalendarPlus, MapPinned, Feather } from 'lucide-react';
import {
  getDateByTimezone,
  getTodayInJapan,
  JST_TIMEZONE,
  DEFAULT_DATE_TEXT,
} from '@/shared/utils/date';
import { buildCalendarEvent, buildGoogleCalendarUrl, canAddToCalendar } from './calendar';
import type { ShinsaData, ShinsaTime } from './types';

const timeColorMap: Record<ShinsaTime, string> = {
  upcoming: 'text-[#2D6A4F]/30',
  history: 'text-[#7A828A]/20',
};
const infoStageStyleMap = {
  outline: 'border-dashed border-ink/30 text-ink/70',
  youkou_published: 'border-moss/40 bg-moss/5 text-moss',
};

type Props = {
  data: ShinsaData;
};

// 與列表查詢的規則一致：日期早於日本今天才算歷史，日期未定算即將舉辦
function getShinsaTime(startAt: string | null): ShinsaTime {
  return startAt && startAt.slice(0, 10) < getTodayInJapan() ? 'history' : 'upcoming';
}

export default function ShinsaCard({ data }: Props) {
  const { id, name, location, startAt, ranks, federation, kyudojo, note, infoStage } = data;
  const locale = useLocale();
  const format = useFormatter();
  const tCard = useTranslations('shinsa_card');
  const tParams = useTranslations('parameters');
  const startAtJSTObj = startAt ? getDateByTimezone(startAt, JST_TIMEZONE) : null;

  let formatStartAt = DEFAULT_DATE_TEXT;
  if (startAtJSTObj && startAtJSTObj.isValid()) {
    formatStartAt = format.dateTime(startAtJSTObj.toDate(), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: JST_TIMEZONE,
    });
  }

  const infoStageKey = infoStage >= 1 ? 'youkou_published' : 'outline';
  const calendarEvent = canAddToCalendar(startAt)
    ? buildCalendarEvent(data, {
        locale,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
        tCard,
        tParams,
      })
    : null;

  const renderRankGrid = () => {
    return (
      <div className="grid w-full grid-cols-4 gap-0">
        {ranks.map((rank) => (
          <div
            key={rank.id}
            className={`
              flex items-center justify-center border
              border-ink/10 px-1 py-1 text-center font-mono
              text-xs leading-none font-bold tracking-wide text-ink/80
            `}
          >
            {tParams(`ranks.${rank.code}`)}
          </div>
        ))}
      </div>
    );
  };

  const renderLocationMap = (kyudojo: ShinsaData['kyudojo'], location: string | null) => {
    const mapQuery = kyudojo
      ? kyudojo.latitude && kyudojo.longitude
        ? `${kyudojo.latitude},${kyudojo.longitude}`
        : kyudojo.address || kyudojo.name || ''
      : '';
    const locationLink = encodeURIComponent(mapQuery);
    const displayName = kyudojo?.name || location || tCard('default_kyudojo');

    if (kyudojo && mapQuery) {
      return (
        <a
          href={`https://www.google.com.tw/maps/search/${locationLink}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full max-w-full min-w-0 items-center gap-1 font-medium text-moss hover:underline"
          title={`${displayName} | ${tCard('open_in_map')}`}
        >
          <MapPinned className="h-4 w-4 shrink-0 opacity-80" />
          <span className="truncate">{displayName}</span>
        </a>
      );
    }

    return (
      <span className="block truncate font-medium text-ink/90" title={displayName}>
        {displayName}
      </span>
    );
  };

  return (
    <li
      className={`
        group relative flex flex-col justify-between
        overflow-hidden rounded-md border border-ink/10
        bg-white p-6 text-sm shadow-xs transition-all
        duration-300 hover:border-moss/40 hover:shadow-md
      `}
    >
      <div className="absolute top-0 bottom-0 left-0 z-20 w-1 origin-center scale-y-0 bg-current/70 transition-transform duration-300 group-hover:scale-y-100" />
      <div className="pointer-events-none absolute top-4 right-4 z-0 transition-colors duration-300">
        <Feather
          strokeWidth={1.5}
          className={`h-16 w-16 ${timeColorMap[getShinsaTime(startAt)]}`}
        />
      </div>

      <div className="relative z-10">
        <div className="mb-3">
          {federation ? (
            <>
              <span>
                {tParams(`prefectures.${federation.prefecture?.code}`) ||
                  tCard('unknown_prefecture')}
              </span>
              <span className="mx-2 text-ink">|</span>
              <span className="truncate">{tCard(`federations.${federation.code}`)}</span>
            </>
          ) : (
            <span>{tCard('unknown_federation')}</span>
          )}
        </div>
        <h4 className="mb-2 line-clamp-2 min-h-14 font-serif text-base leading-snug font-bold text-ink transition-colors group-hover:text-moss md:text-lg">
          {name}
        </h4>
        <div className="mb-3">
          <span
            className={`inline-block rounded-sm border px-2 py-0.5 text-xs font-medium ${infoStageStyleMap[infoStageKey]}`}
          >
            {tCard(`info_stage.${infoStageKey}`)}
          </span>
        </div>
        <div className="space-y-4 border-t border-ink/5 pt-5 text-xs text-ink/80 md:text-sm">
          {ranks && ranks.length > 0 && renderRankGrid()}
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold tracking-wider text-ink/40">
              {tCard('start_date')}
            </span>
            <span className="font-medium text-ink/90">{formatStartAt}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold tracking-wider text-ink/40">
              {tCard('location_name')}
            </span>
            <div className="min-w-0 flex-1">{renderLocationMap(kyudojo, location)}</div>
          </div>
          {note && note.trim() !== '' && (
            <div className="mt-4 border-t border-dashed border-ink/10 pt-4">
              <div
                className={`
                rounded-sm border border-ink/5 bg-canvas/60 p-3
                font-mono text-xs leading-relaxed tracking-wide text-ink/70
              `}
              >
                {note}
              </div>
            </div>
          )}
        </div>
      </div>
      {calendarEvent && (
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/5 pt-4 text-xs">
          <span className="inline-flex items-center gap-1 text-ink/60">
            <CalendarPlus className="h-4 w-4 shrink-0" />
            {tCard('calendar.add')}
          </span>
          <a
            href={buildGoogleCalendarUrl(calendarEvent)}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-moss hover:underline"
          >
            {tCard('calendar.google')}
          </a>
          <a
            // LINE 內建瀏覽器無法開啟 .ics，用 LINE 官方參數改由外部瀏覽器開啟
            href={`/${locale}/api/shinsa/${id}/calendar?openExternalBrowser=1`}
            rel="nofollow"
            className="font-medium text-moss hover:underline"
          >
            {tCard('calendar.ics')}
          </a>
        </div>
      )}
    </li>
  );
}
