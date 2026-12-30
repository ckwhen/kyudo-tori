import { useTranslations, useFormatter, useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SquareArrowOutUpRight, Mail, CupSoda } from 'lucide-react';
import { SUPPORTED_PREFECTURE_CODES } from '@/shared/utils/constants';
import { getDateByTimezone, UTC_TIMEZONE, DEFAULT_DATE_TEXT } from '@/shared/utils/date';

const WISH_FORM_URLS: Record<string, string> = {
  'zh-tw': 'https://forms.gle/fh9eKgpa6Fk1cDkx7',
  ja: 'https://forms.gle/gJTq8edY4JpkNAB16',
  en: 'https://forms.gle/ahgNoAbMoVJMoevq7',
};

type Props = {
  latestSyncAt: string | null;
};

export default function Footer({ latestSyncAt }: Props) {
  const currentLocale = useLocale();
  const format = useFormatter();
  const tFooter = useTranslations('landing_page.footer');
  const latestSyncAtObj = latestSyncAt ? getDateByTimezone(latestSyncAt, UTC_TIMEZONE) : null;

  let formatLatestSyncAt = DEFAULT_DATE_TEXT;
  if (latestSyncAtObj && latestSyncAtObj.isValid()) {
    formatLatestSyncAt = format.dateTime(latestSyncAtObj.toDate(), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: UTC_TIMEZONE,
      timeZoneName: 'short',
    });
  }

  return (
    <footer className="mt-auto border-t border-canvas/10 bg-ink py-8 text-sm text-canvas/70">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 md:grid-cols-3">
        <div className="space-y-2 md:pl-16">
          <h4 className="font-bold tracking-widest text-canvas uppercase">
            {tFooter('title_sitemap')}
          </h4>
          <ul className="space-y-2">
            <li>
              <Link href="/" className="transition-colors hover:text-gold">
                {tFooter('link_shinsa')}
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-gold">
                {tFooter('link_about')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold tracking-widest text-canvas uppercase">
            {tFooter('title_changelog')}
          </h4>
          <div>
            <div className="text-gold">
              {tFooter('last_proofread', { date: formatLatestSyncAt })}
            </div>
          </div>
          <div>
            <span>
              {tFooter('supported_prefectures', {
                count: SUPPORTED_PREFECTURE_CODES.length,
              })}
            </span>
          </div>
          <div>
            <a
              href={WISH_FORM_URLS[currentLocale] || WISH_FORM_URLS['zh']}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline-offset-4 transition-colors duration-200 hover:text-gold hover:underline"
            >
              {tFooter('link_wish_prefectures')}
              <SquareArrowOutUpRight className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold tracking-widest text-canvas uppercase">
            {tFooter('title_contact_support')}
          </h4>
          <ul className="space-y-2">
            <li>
              <Link
                href="/contact"
                className="flex w-fit items-center gap-1 transition-colors hover:text-gold"
              >
                <Mail className="h-4 w-4" />
                <span>{tFooter('link_contact')}</span>
              </Link>
            </li>
            {/* 沒有設定網址就不顯示贊助按鈕 */}
            {process.env.NEXT_PUBLIC_KOFI_URL && (
              <li>
                <a
                  href={process.env.NEXT_PUBLIC_KOFI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={tFooter('coke_title')}
                  className="flex w-fit items-center justify-center gap-2 rounded-sm border border-gold/30 bg-moss px-3 py-2 font-semibold text-canvas shadow-sm transition-all hover:scale-[1.02] hover:border-gold hover:bg-[#2e3d2d] active:scale-[0.98]"
                >
                  <CupSoda className="h-5 w-5" />
                  <span>Buy me an Original Coke</span>
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-canvas/5 px-6 pt-6 text-center font-mono text-xs tracking-wide opacity-40">
        &copy; 2026 Wen Chih-Kai (Kyudo Tori)
      </div>
    </footer>
  );
}
