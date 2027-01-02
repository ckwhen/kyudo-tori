'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { Globe, ChevronDown, Check } from 'lucide-react';

export default function LocaleSwitcher() {
  const currentLocale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const tSwitcher = useTranslations('locale_switcher');
  const langOptions = [
    { code: 'zh-tw', label: tSwitcher('zh-tw'), short: tSwitcher('zh-tw_short') },
    { code: 'ja', label: tSwitcher('ja'), short: tSwitcher('ja_short') },
    { code: 'en', label: tSwitcher('en'), short: tSwitcher('en_short') },
  ];

  const handleLocaleChange = (nextLocale: string) => {
    if (nextLocale === currentLocale) return;

    startTransition(() => {
      router.replace({ pathname }, { locale: nextLocale });
      setIsOpen(false);
    });
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentOption = langOptions.find((opt) => opt.code === currentLocale);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setIsOpen(!isOpen)}
        className={`
          inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink/15 bg-ink/5 py-1.5
          pr-2 pl-3
          text-sm font-medium text-muted transition-all
          duration-200 hover:bg-canvas/20 disabled:opacity-50
        `}
      >
        <span className="shrink-0">
          <Globe />
        </span>
        <span className="sm:hidden">{currentOption?.short}</span>
        <span className="hidden sm:inline">{currentOption?.label}</span>
        <span
          className={`
          ml-auto
          text-xs transition-transform duration-200
          ${isOpen ? '-rotate-180' : ''}
        `}
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>

      {isOpen && (
        <div
          className={`
            absolute right-0 z-50 mt-2 min-w-50
            rounded-md bg-surface py-1 shadow-lg
            ring-1 ring-ink/5 focus:outline-none
          `}
        >
          {langOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => handleLocaleChange(option.code)}
              className={`
                flex w-full cursor-pointer items-center justify-between
                px-4 py-2 text-left text-sm transition-colors duration-150
                ${
                  currentLocale === option.code
                    ? 'bg-moss/10 font-semibold text-moss'
                    : 'text-content hover:bg-ink/5'
                }
              `}
            >
              <span>{option.label}</span>
              {currentLocale === option.code && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
