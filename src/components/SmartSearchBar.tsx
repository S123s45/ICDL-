import React, { useMemo, useState } from 'react';
import { BookOpen, FileText, Keyboard, Search, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KEYBOARD_SHORTCUTS } from '../data/shortcutsData';
import { LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { HighlightText, normalizeSearchText } from './CommonUI';

interface SmartSearchPanelProps {
  onNavigate?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}

function extractSnippet(candidates: string[], rawQuery: string): string {
  const nq = normalizeSearchText(rawQuery);
  if (!nq) return candidates[0] || '';
  for (const cand of candidates) {
    if (!cand) continue;
    const normCand = normalizeSearchText(cand);
    const idx = normCand.indexOf(nq);
    if (idx !== -1) {
      const start = Math.max(0, idx - 32);
      const end = Math.min(cand.length, idx + rawQuery.trim().length + 68);
      const prefix = start > 0 ? '...' : '';
      const suffix = end < cand.length ? '...' : '';
      return `${prefix}${cand.slice(start, end).trim()}${suffix}`;
    }
  }
  return candidates.find(Boolean)?.slice(0, 95) || '';
}

export const SmartSearchPanel: React.FC<SmartSearchPanelProps> = ({
  onNavigate,
  autoFocus = false,
  compact = false,
}) => {
  const {
    content,
    openLessonFromSearch,
    openShortcutFromSearch,
    openLibraryMediaFromSearch,
  } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const clean = query.trim();
    const nq = normalizeSearchText(clean);
    if (!nq) {
      return { lessons: [], shortcuts: [], files: [], total: 0 };
    }

    const moduleMap = new Map(content.modules.map((m) => [m.id, m]));

    // ۱. جستجو در عنوان و متن کامل تمام ریزدرس‌های ۷ فصل
    const matchedLessons = content.lessons
      .map((lesson) => {
        const mod = moduleMap.get(lesson.moduleId);
        const modTitle = mod ? mod.title : 'سرفصل ICDL';
        const candidates = [
          lesson.title,
          lesson.introduction,
          ...lesson.objectives,
          ...lesson.prerequisites,
          ...lesson.steps.flatMap((s) => [
            s.title,
            s.instruction,
            s.englishTerm || '',
            s.persianTranslation || '',
            s.shortcut || '',
            s.beginnerNote || '',
          ]),
          lesson.realWorldExample.title,
          lesson.realWorldExample.scenario,
          lesson.realWorldExample.outcome,
          ...lesson.examTips,
          ...lesson.commonMistakes,
          lesson.summary,
          lesson.englishSummary || '',
          lesson.persianTranslationNote || '',
        ].filter(Boolean);

        const combinedNorm = normalizeSearchText(`${modTitle} ${LEVEL_LABELS[lesson.level]} ${candidates.join(' ')}`);
        if (!combinedNorm.includes(nq)) return null;

        const titleNorm = normalizeSearchText(lesson.title);
        const score = titleNorm.includes(nq) ? 2 : 1;
        return {
          lesson,
          moduleTitle: modTitle,
          levelLabel: LEVEL_LABELS[lesson.level],
          snippet: extractSnippet(candidates, clean),
          score,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => b.score - a.score);

    // ۲. جستجو در کلیدهای میانبر (Shortcuts)
    const matchedShortcuts = KEYBOARD_SHORTCUTS.map((sc) => {
      const keysText = sc.keys.join(' + ');
      const keysCompact = sc.keys.join('+');
      const candidates = [
        sc.title,
        keysText,
        sc.simpleExplanation,
        sc.exampleUsage,
        sc.keyboardLocationHint,
      ];
      const hay = normalizeSearchText(`${candidates.join(' ')} ${keysCompact}`);
      if (!hay.includes(nq)) return null;

      return {
        shortcut: sc,
        snippet: extractSnippet([sc.simpleExplanation, sc.exampleUsage, sc.keyboardLocationHint], clean),
      };
    }).filter((item): item is NonNullable<typeof item> => Boolean(item));

    // ۳. جستجو در فایل‌های کتابخانه آفلاین
    const matchedFiles = (content.libraryMedia || [])
      .map((item) => {
        const mod = moduleMap.get(item.moduleId);
        const modTitle = mod ? mod.title : 'کتابخانه آفلاین';
        const candidates = [item.title, item.description, item.fileName, modTitle];
        const hay = normalizeSearchText(candidates.join(' '));
        if (!hay.includes(nq)) return null;

        return {
          media: item,
          moduleTitle: modTitle,
          snippet: extractSnippet([item.description, item.fileName], clean),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    return {
      lessons: matchedLessons,
      shortcuts: matchedShortcuts,
      files: matchedFiles,
      total: matchedLessons.length + matchedShortcuts.length + matchedFiles.length,
    };
  }, [query, content.lessons, content.modules, content.libraryMedia]);

  const trimmed = query.trim();

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600 dark:text-sky-400" />
        <input
          type="search"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی سریع آفلاین (جدول، هارد، فرمول، چاپ، Ctrl+C...)"
          className={`w-full rounded-xl border border-slate-300 bg-slate-50 pr-9 pl-8 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 ${
            compact ? 'min-h-[38px] py-1.5 text-xs' : 'min-h-[44px] py-2.5'
          }`}
        />
        {trimmed && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="پاک کردن جستجو"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {trimmed && (
        <div
          className={`overflow-y-auto rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-3 ${
            compact ? 'max-h-[55vh]' : 'max-h-[65vh]'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>نتایج زنده جستجو برای «{trimmed}»</span>
            </span>
            <span>{toPersianDigits(results.total)} مورد</span>
          </div>

          {results.total === 0 ? (
            <div className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
              موردی برای «{trimmed}» پیدا نشد. کلمه کوتاه‌تر یا ساده‌تری را امتحان کنید.
            </div>
          ) : (
            <>
              {/* دسته ۱: ریزدرس‌های ۷ فصل */}
              {results.lessons.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-bold text-sky-800 dark:text-sky-300">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>ریزدرس‌های ۷ فصل ({toPersianDigits(results.lessons.length)})</span>
                  </div>
                  <div className="space-y-1.5">
                    {results.lessons.map(({ lesson, moduleTitle, levelLabel, snippet }) => (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => {
                          openLessonFromSearch(lesson.id, trimmed);
                          onNavigate?.();
                        }}
                        className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-right transition hover:border-sky-500 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-sky-600 dark:hover:bg-sky-950/30"
                      >
                        <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                          {moduleTitle} &gt; سطح {levelLabel} &gt;{' '}
                          <span className="font-bold text-slate-900 dark:text-white">
                            <HighlightText text={lesson.title} query={trimmed} />
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                          <HighlightText text={snippet} query={trimmed} />
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* دسته ۲: کلیدهای میانبر */}
              {results.shortcuts.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>کلیدهای میانبر کیبورد ({toPersianDigits(results.shortcuts.length)})</span>
                  </div>
                  <div className="space-y-1.5">
                    {results.shortcuts.map(({ shortcut, snippet }) => (
                      <button
                        key={shortcut.id}
                        type="button"
                        onClick={() => {
                          openShortcutFromSearch(shortcut.id, trimmed);
                          onNavigate?.();
                        }}
                        className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-right transition hover:border-amber-500 hover:bg-amber-50/60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-amber-600 dark:hover:bg-amber-950/25"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            <HighlightText text={shortcut.title} query={trimmed} />
                          </span>
                          <span
                            dir="ltr"
                            className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] font-semibold text-white dark:bg-slate-700"
                          >
                            <HighlightText text={shortcut.keys.join(' + ')} query={trimmed} />
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                          <HighlightText text={snippet} query={trimmed} />
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* دسته ۳: فایل‌های کتابخانه آفلاین */}
              {results.files.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <FileText className="h-3.5 w-3.5" />
                    <span>فایل‌های کتابخانه آفلاین ({toPersianDigits(results.files.length)})</span>
                  </div>
                  <div className="space-y-1.5">
                    {results.files.map(({ media, moduleTitle, snippet }) => (
                      <button
                        key={media.id}
                        type="button"
                        onClick={() => {
                          openLibraryMediaFromSearch(media.id, trimmed);
                          onNavigate?.();
                        }}
                        className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-right transition hover:border-emerald-500 hover:bg-emerald-50/60 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/25"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 dark:text-white">
                            <HighlightText text={media.title} query={trimmed} />
                          </span>
                          <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            {moduleTitle}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[10px] font-mono-code text-slate-500 dark:text-slate-400">
                          <HighlightText text={media.fileName} query={trimmed} />
                        </div>
                        {snippet && (
                          <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                            <HighlightText text={snippet} query={trimmed} />
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
