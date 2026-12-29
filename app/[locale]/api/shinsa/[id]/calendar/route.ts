import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getShinsaById } from '@/features/shinsa/service';
import {
  buildCalendarEvent,
  buildIcs,
  canAddToCalendar,
} from '@/features/shinsa/calendar';

const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ locale: string, id: string }>,
};

export async function GET(_request: Request, { params }: Props): Promise<Response> {
  const { locale, id } = await params;

  if (!hasLocale(routing.locales, locale) || !UUID_PATTERN.test(id)) {
    return new Response(null, { status: 404 });
  }

  const { data: shinsa, errorCode } = await getShinsaById(id);

  if (errorCode) {
    return new Response(null, { status: 500 });
  }

  if (!shinsa || !canAddToCalendar(shinsa.startAt)) {
    return new Response(null, { status: 404 });
  }

  const tCard = await getTranslations({ locale, namespace: 'shinsa_card' });
  const tParams = await getTranslations({ locale, namespace: 'parameters' });
  const event = buildCalendarEvent(shinsa, {
    locale,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    tCard,
    tParams,
  });

  if (!event) {
    return new Response(null, { status: 404 });
  }

  return new Response(buildIcs(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      // inline 讓手機可以直接開啟日曆；瀏覽器無法顯示時會改為下載
      'Content-Disposition': `inline; filename="shinsa-${event.startDate}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
