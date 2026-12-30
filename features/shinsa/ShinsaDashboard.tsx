'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCopyToClipboard } from 'usehooks-ts';
import { useAppToast } from '@/shared/hooks/useAppToast';
import { Pagination, Button } from '@/shared/components';
import {
  FILTER_SEPARATOR,
  NOTIFICATION_CODES,
  SUPPORTED_PREFECTURE_CODES,
} from '@/shared/utils/constants';
import type { Option, RegionOption, RegionOptionData, RankOptionData } from '@/shared/utils/types';
import { ERROR_CODES, type ErrorCode } from '@/shared/utils/error-handler';
import { MONTH_KEYS } from '@/shared/utils/date';
import type { ShinsaData, ShinsaTime } from './types';
import ShinsaFiltersModal, { FilterState } from './ShinsaFiltersModal';
import ShinsaCard from './ShinsaCard';

const TIME_TABS: { value: ShinsaTime; activeClass: string; dotClass: string }[] = [
  {
    value: 'upcoming',
    activeClass:
      'aria-pressed:bg-[#E8F2EC] aria-pressed:text-[#2D6A4F] aria-pressed:border-[#2D6A4F]/30',
    dotClass: 'bg-[#2D6A4F]',
  },
  {
    value: 'history',
    activeClass:
      'aria-pressed:bg-[#F0F1F3] aria-pressed:text-[#5F676F] aria-pressed:border-[#7A828A]/40',
    dotClass: 'bg-[#7A828A]',
  },
];

type Props = {
  data: ShinsaData[];
  errorCode?: ErrorCode;
  time: ShinsaTime;
  regionOptionData: RegionOptionData[];
  rankOptionData: RankOptionData[];
  pagination: {
    offset: number;
    limit: number;
    count: number;
  };
};

export default function ShinsaDashboard({
  data,
  errorCode,
  time,
  regionOptionData,
  rankOptionData,
  pagination,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tDashboard = useTranslations('shinsa_dashboard');
  const tParams = useTranslations('parameters');
  const { showError, showNotification } = useAppToast();
  const [_copiedText, copyToClipboard] = useCopyToClipboard();
  const { limit } = pagination;
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    if (errorCode) {
      showError(errorCode);
    }
  }, [errorCode, showError]);

  const monthOptions: Option[] = useMemo(() => {
    return MONTH_KEYS.map((month, i) => ({
      value: `${i + 1}`,
      label: tParams(`months.${month}`),
    }));
  }, [tParams]);
  const regionOptions: RegionOption[] = useMemo(() => {
    return regionOptionData
      .map((r) => {
        const activatedPrefectures = r.prefectures
          .filter((p) => SUPPORTED_PREFECTURE_CODES.includes(p.code))
          .map((p) => ({
            value: p.code,
            label: tParams(`prefectures.${p.code}`),
          }));

        return {
          value: r.code,
          label: tParams(`regions.${r.code}`),
          prefectures: activatedPrefectures,
        };
      })
      .filter((r) => r.prefectures.length > 0);
  }, [regionOptionData, tParams]);
  const rankOptions: Option[] = useMemo(() => {
    return rankOptionData.map((r) => ({
      value: r.code,
      label: tParams(`ranks.${r.code}`),
    }));
  }, [rankOptionData, tParams]);

  const currentFilters: FilterState = {
    prefectures: searchParams.get('prefectures')?.split(FILTER_SEPARATOR).filter(Boolean) || [],
    ranks: searchParams.get('ranks')?.split(FILTER_SEPARATOR).filter(Boolean) || [],
    months: searchParams.get('months')?.split(FILTER_SEPARATOR).filter(Boolean) || [],
  };
  const updateUrl = ({
    prefectures: nextPrefectures,
    ranks: nextRanks,
    months: nextMonths,
  }: FilterState) => {
    const params = new URLSearchParams();

    if (time === 'history') params.set('time', time);
    if (nextPrefectures.length > 0)
      params.set('prefectures', nextPrefectures.join(FILTER_SEPARATOR));
    if (nextRanks.length > 0) params.set('ranks', nextRanks.join(FILTER_SEPARATOR));
    if (nextMonths.length > 0) params.set('months', nextMonths.join(FILTER_SEPARATOR));

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  // 切換分類或回第一頁時保留篩選條件，只重設頁碼
  const goToFirstPage = (nextTime: ShinsaTime) => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete('page');
    params.delete('time');
    if (nextTime === 'history') params.set('time', nextTime);

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const getAllPrefectures = () => regionOptions.flatMap((r) => r.prefectures);
  const getBadgeLabel = (key: keyof FilterState, value: string) => {
    if (key === 'prefectures')
      return getAllPrefectures().find((p) => p.value === value)?.label || value;
    if (key === 'ranks') return rankOptions.find((r) => r.value === value)?.label || value;
    if (key === 'months') return monthOptions.find((m) => m.value === value)?.label || value;

    return value;
  };

  const handleRemoveBadge = (key: keyof FilterState, value: string) => {
    const nextFilters = {
      ...currentFilters,
      [key]: currentFilters[key].filter((item) => item !== value),
    };
    updateUrl(nextFilters);
  };
  const handleClearAllBadges = () => {
    updateUrl({ prefectures: [], ranks: [], months: [] });
  };

  const handleShareLink = async () => {
    const queryString = searchParams.toString();
    const currentFullUrl = `${window.location.origin}${pathname}${queryString ? `?${queryString}` : ''}`;

    const success = await copyToClipboard(currentFullUrl);

    if (success) {
      showNotification(NOTIFICATION_CODES.COPY_SUCCESS);
    } else {
      showError(ERROR_CODES.COPY_OPERATION_FAILED);
    }
  };

  const hasAnyFilter = Object.values(currentFilters).some((arr) => arr.length > 0);

  const renderFilterBadges = () => {
    if (!hasAnyFilter) {
      return <span className="text-ink/40">{tDashboard('no_filters')}</span>;
    }

    return (
      <>
        {(Object.keys(currentFilters) as Array<keyof FilterState>).map((key) =>
          currentFilters[key].map((value) => (
            <span
              key={`${key}-${value}`}
              className={`
                inline-flex items-center font-medium
                text-ink/40 underline decoration-ink/20 underline-offset-4
                transition-colors select-none hover:text-moss hover:decoration-moss
              `}
            >
              <span>{getBadgeLabel(key, value)}</span>
              <button
                type="button"
                onClick={() => handleRemoveBadge(key, value)}
                className="cursor-pointer p-0.5 text-ink/30 transition-colors hover:text-moss active:scale-75"
                aria-label={tDashboard('remove_condition', {
                  condition: getBadgeLabel(key, value),
                })}
              >
                <X className="h-4 w-4" />
              </button>
            </span>
          )),
        )}
        <button
          type="button"
          onClick={handleClearAllBadges}
          className="ml-1 cursor-pointer font-medium text-ink/40 underline decoration-ink/20 underline-offset-4 hover:text-moss hover:decoration-moss"
        >
          {tDashboard('clear_all')}
        </button>
      </>
    );
  };

  const renderEmptyState = () => {
    const isPageOutOfRange = pagination.count > 0;

    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center text-ink/60">
        <p>{tDashboard(isPageOutOfRange ? 'empty.page_out_of_range' : `empty.${time}`)}</p>
        {isPageOutOfRange && (
          <Button onClick={() => goToFirstPage(time)}>
            {tDashboard('empty.back_to_first_page')}
          </Button>
        )}
        {!isPageOutOfRange && time === 'upcoming' && (
          <Button onClick={() => goToFirstPage('history')}>
            {tDashboard('empty.view_history')}
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="text-sm">
      <div
        className={`
        mb-8 flex flex-col items-center
        justify-between gap-2
      `}
      >
        <div className="flex w-full shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {TIME_TABS.map(({ value, activeClass, dotClass }) => (
              <Button
                key={value}
                aria-pressed={value === time}
                onClick={() => goToFirstPage(value)}
                className={activeClass}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${value === time ? dotClass : 'bg-ink/20'}`}
                  ></span>
                  <span>{tDashboard(`time.${value}`)}</span>
                </div>
              </Button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <Button onClick={() => setIsFilterOpen(true)}>
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="h-4 w-4 text-moss/70" />
                <span className="tracking-wide">{tDashboard('filter')}</span>
              </div>
            </Button>
            <Button onClick={handleShareLink}>
              <Share2 className="h-4 w-4 text-ink/70" />
            </Button>
          </div>
        </div>
        <div className="mt-2 flex w-full justify-end border-t border-ink/5 pt-2">
          <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 sm:max-w-[50%]">
            {renderFilterBadges()}
          </div>
        </div>
      </div>
      <ul className="m-0 grid grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
        {data.map((shinsa) => (
          <ShinsaCard key={shinsa.id} data={shinsa} />
        ))}
      </ul>
      {data.length === 0 && !errorCode && renderEmptyState()}
      {data.length > 0 && (
        <Pagination
          {...pagination}
          onChange={(nextOffset) => {
            const nextPage = Math.floor(nextOffset / limit) + 1;
            const currentParams = new URLSearchParams(Array.from(searchParams.entries()));

            currentParams.set('page', nextPage + '');

            router.push(`/?${currentParams + ''}`);
            window.scrollTo({ top: 350, behavior: 'smooth' });
          }}
        />
      )}
      <ShinsaFiltersModal
        key={JSON.stringify(currentFilters)}
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        currentFilters={currentFilters}
        regionOptions={regionOptions}
        rankOptions={rankOptions}
        monthOptions={monthOptions}
        onApply={updateUrl}
      />
    </div>
  );
}
