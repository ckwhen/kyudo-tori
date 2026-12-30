'use client';

import { useState } from 'react';
import { SlidersHorizontal, X, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { types } from '@/shared/utils';
import { FilterButton } from '@/shared/components';

export interface FilterState {
  prefectures: string[];
  ranks: string[];
  months: string[];
}

type Props = {
  isOpen: boolean;
  regionOptions: types.RegionOption[];
  rankOptions: types.Option[];
  monthOptions: types.Option[];
  currentFilters: FilterState;
  onApply: (nextFilters: FilterState) => void;
  onClose: () => void;
};

export default function ShinsaFiltersModal({
  isOpen,
  regionOptions,
  rankOptions,
  monthOptions,
  currentFilters,
  onApply,
  onClose,
}: Props) {
  const tModal = useTranslations('shinsa_filters_modal');
  const [tempFilters, setTempFilters] = useState<FilterState>({
    prefectures: [...currentFilters.prefectures],
    ranks: [...currentFilters.ranks],
    months: [...currentFilters.months],
  });
  const [clickedRegion, setClickedRegion] = useState<string>('');

  if (!isOpen) return null;

  const defaultRegion = regionOptions.length > 0 ? regionOptions[0].value : '';
  const activeRegion = clickedRegion || defaultRegion;
  const currentActiveRegionData = regionOptions.find((region) => region.value === activeRegion);

  const toggleSelection = (key: keyof FilterState, value: string) => {
    setTempFilters((prev) => {
      const currentItems = prev[key];
      const nextItems = currentItems.includes(value)
        ? currentItems.filter((item) => item !== value)
        : [...currentItems, value];
      return { ...prev, [key]: nextItems };
    });
  };
  const resetFilter = () => {
    setTempFilters({
      prefectures: [],
      ranks: [],
      months: [],
    });
    setClickedRegion('');
  };

  const renderRegionsBlock = (regionOptions: types.RegionOption[]) => {
    return (
      <div className="space-y-4">
        <h4 className="mb-3 font-serif font-bold tracking-wider text-ink/60">
          {tModal('title_region')}
        </h4>
        <div className="mb-0 grid grid-cols-3 gap-2">
          {regionOptions.map((region) => {
            const regVal = region.value;
            const isActive = regVal === activeRegion;
            const selectedCount = region.prefectures.filter((p) =>
              tempFilters.prefectures.includes(p.value),
            ).length;

            return (
              <button
                key={regVal}
                type="button"
                onClick={() => setClickedRegion(regVal)}
                className={`
                  cursor-pointer rounded-xl px-3 py-2
                  font-medium whitespace-nowrap transition-all
                  ${isActive ? 'bg-moss font-bold text-canvas' : 'bg-ink/5 text-ink/70'}
                `}
              >
                <span>{region.label}</span>
                {selectedCount > 0 && (
                  <span className="py-0.2 ml-1 rounded-full bg-moss px-1.5 text-[10px] text-canvas">
                    {selectedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <h4 className="my-3 font-serif font-bold tracking-wider text-ink/60">
          {tModal('title_prefecture')}
        </h4>
        {currentActiveRegionData && (
          <div className="my-2 flex shrink-0 justify-end">
            {(() => {
              const currentPrefValues = currentActiveRegionData.prefectures.map((p) => p.value);
              const isAllSelected = currentPrefValues.every((value) =>
                tempFilters.prefectures.includes(value),
              );

              const handleToggleSelectAll = () => {
                setTempFilters((prev) => {
                  let nextPrefs = [...prev.prefectures];
                  if (isAllSelected) {
                    nextPrefs = nextPrefs.filter((value) => !currentPrefValues.includes(value));
                  } else {
                    const filteredOtherRegions = nextPrefs.filter(
                      (value) => !currentPrefValues.includes(value),
                    );
                    nextPrefs = [...filteredOtherRegions, ...currentPrefValues];
                  }
                  return { ...prev, prefectures: nextPrefs };
                });
              };

              let selectLabel = (
                <>
                  <Check className="mr-1 h-3 w-3" />
                  <span>{tModal('select_all')}</span>
                </>
              );
              if (isAllSelected) {
                selectLabel = (
                  <>
                    <X className="mr-1 h-3 w-3" />
                    <span>{tModal('deselect_all')}</span>
                  </>
                );
              }

              return (
                <button
                  type="button"
                  onClick={handleToggleSelectAll}
                  className="flex cursor-pointer items-center justify-center px-2 py-1 text-xs font-medium text-ink/50 underline underline-offset-2 transition-colors select-none hover:text-moss"
                >
                  {selectLabel}
                </button>
              );
            })()}
          </div>
        )}
        {currentActiveRegionData && (
          <div className="animate-in fade-in grid min-h-33 grid-cols-3 content-start gap-2 duration-200">
            {currentActiveRegionData.prefectures.map((pref) => {
              const valStr = String(pref.value);
              const isSelected = tempFilters.prefectures.includes(valStr);

              return (
                <FilterButton
                  key={valStr}
                  isSelected={isSelected}
                  onClick={() => toggleSelection('prefectures', valStr)}
                >
                  {pref.label}
                </FilterButton>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderRankOption = (rank: types.Option) => {
    const isSelected = tempFilters.ranks.includes(rank.value);

    return (
      <FilterButton
        key={rank.value}
        isSelected={isSelected}
        onClick={() => toggleSelection('ranks', rank.value)}
      >
        {rank.label}
      </FilterButton>
    );
  };

  const renderMonthOption = (month: types.Option) => {
    const isSelected = tempFilters.months.includes(month.value);

    return (
      <FilterButton
        key={month.value}
        isSelected={isSelected}
        onClick={() => toggleSelection('months', month.value)}
      >
        {month.label}
      </FilterButton>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-sm">
      <div
        className="animate-in fade-in absolute inset-0 bg-ink/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => {
          resetFilter();
          onClose();
        }}
      />
      <div
        className={`
        animate-in fade-in zoom-in-95 relative z-10 flex max-h-[85vh] w-full max-w-lg transform
        flex-col overflow-hidden rounded-sm border
        border-ink/10 bg-canvas text-ink shadow-2xl transition-all duration-200
      `}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-ink/10 px-6 pt-6 pb-3">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold">
            <SlidersHorizontal className="h-4 w-4 text-moss" />
            <span>{tModal('filter')}</span>
          </h3>
          <button
            type="button"
            onClick={() => {
              resetFilter();
              onClose();
            }}
            className="cursor-pointer rounded-full p-1.5 text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink active:scale-95"
            aria-label={tModal('close_window')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {renderRegionsBlock(regionOptions)}
          <div>
            <h4 className="mb-3 font-serif font-bold tracking-wider text-ink/60">
              {tModal('review_rank')}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {rankOptions.map((rank) => renderRankOption(rank))}
            </div>
          </div>
          <div>
            <h4 className="mb-3 font-serif font-bold tracking-wider text-ink/60">
              {tModal('holding_month')}
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {monthOptions.map((month) => renderMonthOption(month))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between border-t border-ink/10 px-6 pt-3 pb-6">
          <button
            type="button"
            onClick={resetFilter}
            className="cursor-pointer font-bold text-ink/50 transition-colors select-none hover:text-ink active:scale-98"
          >
            {tModal('clear_all')}
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(tempFilters);
              onClose();
            }}
            className="transform cursor-pointer rounded-md bg-moss px-7 py-2 font-bold tracking-wider text-canvas shadow-xs transition-colors hover:bg-ink active:scale-[0.97]"
          >
            {tModal('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
