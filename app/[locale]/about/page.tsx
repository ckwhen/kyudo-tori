import { ReactNode } from 'react';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { services as shinsaServices } from '@/features/shinsa';
import { tw } from '@/shared/utils/tw';
import { type PageLocaleParams } from '@/shared/utils/types';

// 收錄地區來自資料庫，每次開啟都重新查詢，避免停在建置當時的內容
export const revalidate = 0;

const sectionTitleClass = tw`border-b pb-2 text-xl font-semibold text-ink`;

export default async function AboutPage({ params }: PageLocaleParams) {
  const resolvedParams = await params;
  const { locale } = resolvedParams;
  const tAbout = await getTranslations('about');
  const tPrefectures = await getTranslations('parameters.prefectures');

  setRequestLocale(locale);

  const coveredPrefecturesRes = await shinsaServices.getCoveredPrefectures();
  const prefectureNames = (coveredPrefecturesRes.data ?? [])
    .map((code) => tPrefectures(code))
    .join(tAbout('coverage_separator'));

  const renderStrongText = (chunks: ReactNode) => (
    <strong className="font-semibold text-ink">{chunks}</strong>
  );
  const renderContactLink = (chunks: ReactNode) => (
    <Link
      href="/contact"
      className="text-ink underline underline-offset-4 transition-colors hover:text-moss"
    >
      {chunks}
    </Link>
  );

  return (
    <main className="prose-readable px-6 py-12 md:py-20">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{tAbout('page_title')}</h1>

      <div className="mt-8 space-y-12 leading-7 text-content">
        <section className="space-y-4">
          <h2 className={sectionTitleClass}>{tAbout('why_title')}</h2>
          <p>{tAbout('why_paragraph')}</p>
        </section>

        <section className="space-y-4">
          <h2 className={sectionTitleClass}>{tAbout('coverage_title')}</h2>
          <p>{tAbout('coverage_paragraph')}</p>
          {/* 查詢失敗或沒有資料時不顯示清單 */}
          {prefectureNames && <p>{tAbout('coverage_list', { prefectures: prefectureNames })}</p>}
        </section>

        <section className="space-y-4">
          <h2 className={sectionTitleClass}>{tAbout('notice_title')}</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>{tAbout('notice_unofficial')}</li>
            <li>{tAbout('notice_official_source')}</li>
            <li>{tAbout('notice_manual_update')}</li>
            <li>{tAbout('notice_outline_only')}</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className={sectionTitleClass}>{tAbout('tech_title')}</h2>
          <p>{tAbout.rich('tech_paragraph', { bold: renderStrongText })}</p>
        </section>

        <section className="space-y-4">
          <h2 className={sectionTitleClass}>{tAbout('report_title')}</h2>
          <p>{tAbout.rich('report_paragraph', { contact: renderContactLink })}</p>
        </section>
      </div>
    </main>
  );
}
