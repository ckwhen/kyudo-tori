import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LocaleSwitcher from './LocaleSwitcher';

export default function Header() {
  const t = useTranslations('landing_page');

  return (
    <header className="sticky top-0 z-50 flex h-22.5 px-6 md:px-12 border-b border-ink/10 bg-canvas items-center">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-center gap-1.5 text-left text-ink">
        <h1 className="font-serif text-xl leading-none font-bold tracking-widest md:text-2xl">
          <Link href="/" className="transition-opacity hover:opacity-90">
            Kyudo Tori
          </Link>
        </h1>
        <p className="text-[11px] leading-none font-medium tracking-wider text-muted md:text-xs">
          {t('subtitle')}
        </p>
      </div>
      <div className="shrink-0">
        <LocaleSwitcher />
      </div>
    </header>
  );
}
