import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toPersianDigits } from '../utils/assets';

export interface HorizontalPageTab {
  id: string;
  label: string;
  badge?: string;
}

interface HorizontalPagerProps {
  pages: HorizontalPageTab[];
  currentIndex: number;
  onChangeIndex: (index: number) => void;
  children: React.ReactNode;
  prevLabel?: string;
  nextLabel?: string;
}

export const HorizontalPager: React.FC<HorizontalPagerProps> = ({
  pages,
  currentIndex,
  onChangeIndex,
  children,
  prevLabel = 'صفحه قبلی',
  nextLabel = 'صفحه بعدی',
}) => {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const safeIndex = Math.max(0, Math.min(currentIndex, Math.max(0, pages.length - 1)));

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx) * 0.8) return;
    // In RTL mobile: swipe right -> next page, swipe left -> previous page
    if (dx > 0 && safeIndex < pages.length - 1) {
      onChangeIndex(safeIndex + 1);
    } else if (dx < 0 && safeIndex > 0) {
      onChangeIndex(safeIndex - 1);
    }
  };

  return (
    <div className="space-y-4">
      {pages.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {pages.map((p, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                className={`min-h-[42px] shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="tabular-nums opacity-75">{toPersianDigits(idx + 1)}.</span>
                <span>{p.label}</span>
                {p.badge && <span className="opacity-80">({p.badge})</span>}
              </button>
            );
          })}
        </div>
      )}

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="transition-opacity duration-200"
      >
        {children}
      </div>

      {pages.length > 1 && (
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => onChangeIndex(Math.max(0, safeIndex - 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
            <span>{prevLabel}</span>
          </button>

          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            صفحه {toPersianDigits(safeIndex + 1)} از {toPersianDigits(pages.length)}
          </div>

          <button
            type="button"
            disabled={safeIndex >= pages.length - 1}
            onClick={() => onChangeIndex(Math.min(pages.length - 1, safeIndex + 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-700 text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5 hover:bg-sky-800"
          >
            <span>{nextLabel}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
