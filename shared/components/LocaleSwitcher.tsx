'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { Earth, ChevronDown, Check } from 'lucide-react';

export default function LocaleSwitcher() {
  const currentLocale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const tSwitcher = useTranslations('locale_switcher');
  const langOptions = [
    { code: 'zh-tw', label: tSwitcher('zh-tw') },
    { code: 'ja', label: tSwitcher('ja') },
    { code: 'en', label: tSwitcher('en') },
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

  const currentLabel = langOptions.find((opt) => opt.code === currentLocale)?.label || 'Language';

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setIsOpen(!isOpen)}
        className={`
          inline-flex min-w-38 cursor-pointer items-center gap-2 rounded-md border border-canvas/20 bg-white/10 py-1.5
          pr-2 pl-3
          text-sm font-medium text-canvas/90 transition-all
          duration-200 hover:bg-white/20 hover:text-canvas disabled:opacity-50
        `}
      >
        <span className="shrink-0">
          <Earth />
        </span>
        <span>{currentLabel}</span>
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
          animate-in fade-in absolute right-0 z-50 mt-2 min-w-50 origin-top-right
          rounded-md bg-white py-1 shadow-lg
          ring-1 ring-black/5 duration-100 focus:outline-none
        `}
        >
          {langOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => handleLocaleChange(option.code)}
              className={`
                transition-color flex w-full cursor-pointer items-center justify-between
                px-4 py-2 text-left text-sm duration-150 
                ${
                  currentLocale === option.code
                    ? 'bg-moss/10 font-semibold text-moss'
                    : 'text-gray-700 hover:bg-gray-100'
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
