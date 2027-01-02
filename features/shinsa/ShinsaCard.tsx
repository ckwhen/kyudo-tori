import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { CalendarPlus, MapPin } from 'lucide-react';
import { Dayjs } from 'dayjs';
import {
  getDateByTimezone,
  getTodayInJapan,
  JST_TIMEZONE,
} from '@/shared/utils/date';
import { tw } from '@/shared/utils/tw';
import { buildCalendarEvent, buildGoogleCalendarUrl, canAddToCalendar } from './calendar';
import type { ShinsaData, ShinsaTime } from './types';

const infoStageStyleMap = {
  outline: 'border-dashed border-ink/30 text-muted',
  youkou_published: 'border-moss/40 bg-moss/5 text-moss',
};
const fieldLabelClass = tw`text-sm font-bold tracking-wider text-muted`;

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
  const isHistory = getShinsaTime(startAt) === 'history';

  const infoStageKey = infoStage >= 1 ? 'youkou_published' : 'outline';
  const calendarEvent = canAddToCalendar(startAt)
    ? buildCalendarEvent(data, {
        locale,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
        tCard,
        tParams,
      })
    : null;

  const renderDate = (dateObj: Dayjs) => {
    const monthValue =
      locale === 'en'
        ? dateObj.locale('en').format('MMM').toUpperCase()
        : dateObj.month() + 1;
    const formatStartAt = format.dateTime(dateObj.toDate(), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: JST_TIMEZONE,
    });

    return (
      <time
        dateTime={dateObj.format('YYYY-MM-DD')}
        aria-label={`${tCard('start_date')} ${formatStartAt}`}
        className="block text-center"
      >
        <div className={isHistory ? 'text-muted' : 'text-moss'}>
          {tCard('month_label', { month: monthValue })}
        </div>
        <div className={`text-4xl font-bold ${isHistory ? 'text-muted' : 'text-ink'}`}>{dateObj.date()}</div>
        <div className="text-xs text-muted">{dateObj.year()}</div>
        <div className="text-xs text-muted">{tCard('date_japan')}</div>
      </time>
    );
  };

  const renderRankGrid = () => {
    return (
      <div className="flex flex-wrap gap-1.5">
        {ranks.map((rank) => (
          <div
            key={rank.id}
            className="rounded-sm border border-ink/15 bg-canvas px-2.5 py-1 text-xs text-content"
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
          <MapPin className="h-4 w-4 shrink-0 opacity-80" />
          <span className="truncate">{displayName}</span>
        </a>
      );
    }

    return (
      <span className="block truncate font-medium text-ink" title={displayName}>
        {displayName}
      </span>
    );
  };

  return (
    <li
      className={`
        group relative flex justify-between
        overflow-hidden rounded-sm border border-ink/10
        bg-surface p-6 text-sm
      `}
    >
      <div className="w-18 shrink-0 border-r border-ink/10 pr-4">
        {startAtJSTObj ? (
          renderDate(startAtJSTObj)
        ) : (
          <span className="text-xl font-bold text-muted">{tCard('date_tbd')}</span>
        )}
      </div>
      <div className="min-w-0 flex-1 pl-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {federation ? (
              <>
                <span>
                  {tParams(`prefectures.${federation.prefecture?.code}`) ||
                    tCard('unknown_prefecture')}
                </span>
                <span className="mx-2">|</span>
                <span>{tCard(`federations.${federation.code}`)}</span>
              </>
            ) : (
              <span>{tCard('unknown_federation')}</span>
            )}
          </div>
          <span
            className={`inline-block rounded-sm border px-2 py-0.5 text-xs font-medium ${infoStageStyleMap[infoStageKey]}`}
          >
            {tCard(`info_stage.${infoStageKey}`)}
          </span>
        </div>
        <h4 className="mb-2 line-clamp-2 min-h-14 font-serif text-base leading-snug font-bold transition-colors group-hover:text-moss md:text-lg">
          {name}
        </h4>
        <div className="space-y-4 border-t border-ink/5 pt-5 text-xs text-content md:text-sm">
          {ranks && ranks.length > 0 && renderRankGrid()}
          <div className="flex flex-col gap-0.5">
            <span className={fieldLabelClass}>{tCard('location_name')}</span>
            <div className="min-w-0 flex-1">{renderLocationMap(kyudojo, location)}</div>
          </div>
          {note && note.trim() !== '' && (
            <div className="mt-4">
              <div
                className={`
                rounded-sm border border-ink/5 bg-canvas/60 p-3
                font-mono text-xs leading-relaxed tracking-wide text-muted
              `}
              >
                {note}
              </div>
            </div>
          )}
        </div>
        {calendarEvent && (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/5 pt-4 text-xs">
            <span className="inline-flex items-center gap-1 text-muted">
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
      </div>
    </li>
  );
}
