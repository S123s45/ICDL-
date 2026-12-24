import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, Clock, NotebookPen, Star, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPersianDate, LEVEL_LABELS, toPersianDigits } from '../utils/assets';
import { Card, PageHeader } from './CommonUI';
import { HorizontalPager } from './HorizontalPager';

export const BookmarksAndNotesView: React.FC = () => {
  const {
    content,
    learningRecord,
    openLesson,
    toggleLessonBookmark,
    saveLessonNote,
    setActiveSection,
  } = useApp();
  const [tabIdx, setTabIdx] = useState(0);

  const moduleMap = useMemo(() => new Map(content.modules.map((m) => [m.id, m])), [content.modules]);
  const lessonMap = useMemo(() => new Map(content.lessons.map((l) => [l.id, l])), [content.lessons]);

  const bookmarkedLessons = useMemo(() => {
    const ids = learningRecord?.bookmarkedLessonIds || [];
    return ids
      .map((id) => lessonMap.get(id))
      .filter((l): l is NonNullable<typeof l> => Boolean(l));
  }, [learningRecord?.bookmarkedLessonIds, lessonMap]);

  const notedEntries = useMemo(() => {
    const map = learningRecord?.lessonNotes || {};
    return Object.entries(map)
      .filter(([, val]) => Boolean(val?.text?.trim()))
      .map(([lessonId, note]) => ({
        lessonId,
        lesson: lessonMap.get(lessonId),
        note,
      }))
      .filter((item): item is { lessonId: string; lesson: NonNullable<typeof item.lesson>; note: { text: string; updatedAt: string } } =>
        Boolean(item.lesson)
      )
      .sort((a, b) => new Date(b.note.updatedAt).getTime() - new Date(a.note.updatedAt).getTime());
  }, [learningRecord?.lessonNotes, lessonMap]);

  if (!learningRecord) return null;

  const pages = [
    {
      id: 'bookmarks',
      label: `درس‌های نشان‌شده (${toPersianDigits(bookmarkedLessons.length)})`,
    },
    {
      id: 'notes',
      label: `یادداشت‌های من (${toPersianDigits(notedEntries.length)})`,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="درس‌های نشان‌شده و یادداشت‌های من"
        subtitle="فهرست درس‌های ستاره‌دار و نکات شخصی نوشته‌شده برای مرور سریع و آمادگی آزمون (همراه با ذخیره در پشتیبان)"
        actions={
          <button
            type="button"
            onClick={() => setActiveSection('lessons')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800"
          >
            <BookOpen className="h-4 w-4" />
            <span>بازگشت به درس‌ها</span>
          </button>
        }
      />

      <HorizontalPager
        pages={pages}
        currentIndex={tabIdx}
        onChangeIndex={setTabIdx}
        prevLabel="بخش قبلی"
        nextLabel="بخش بعدی"
      >
        {/* TAB 0: BOOKMARKED LESSONS */}
        {tabIdx === 0 && (
          <div className="space-y-4">
            {bookmarkedLessons.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-950/50">
                  <Star className="h-6 w-6" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  هنوز درسی را نشانه‌گذاری (ستاره‌دار) نکرده‌اید
                </h2>
                <p className="mx-auto max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
                  هنگام مطالعه هر ریزدرس، روی دکمه ستاره «نشانه‌گذاری درس» در بالای صفحه بزنید تا درس‌های مهم برای مرور سریع اینجا ذخیره شوند.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {bookmarkedLessons.map((lesson) => {
                  const mod = moduleMap.get(lesson.moduleId);
                  const done = learningRecord.completedLessonIds.includes(lesson.id);
                  const hasNote = Boolean(learningRecord.lessonNotes?.[lesson.id]?.text?.trim());
                  return (
                    <Card key={lesson.id} className="p-4 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                              {mod?.title}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              سطح {LEVEL_LABELS[lesson.level]}
                            </span>
                            {done && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                تکمیل‌شده
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleLessonBookmark(lesson.id)}
                            title="حذف از نشان‌شده‌ها"
                            aria-label="حذف نشانه‌گذاری درس"
                            className="rounded-lg p-1.5 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                          >
                            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openLesson(lesson.id)}
                          className="block w-full text-right group"
                        >
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-400">
                            {lesson.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                            {lesson.introduction}
                          </p>
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {toPersianDigits(lesson.durationMinutes)} دقیقه
                          </span>
                          {hasNote && (
                            <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400">
                              <NotebookPen className="h-3.5 w-3.5" />
                              دارای یادداشت
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => openLesson(lesson.id)}
                          className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-400"
                        >
                          <span>مطالعه درس</span>
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: PERSONAL LESSON NOTES */}
        {tabIdx === 1 && (
          <div className="space-y-4">
            {notedEntries.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-400">
                  <NotebookPen className="h-6 w-6" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  هنوز یادداشت شخصی ذخیره نکرده‌اید
                </h2>
                <p className="mx-auto max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
                  در پایین هر درس، بخش «یادداشت شخصی من برای این درس» قرار دارد. با نوشتن نکات کلیدی و زدن دکمه «ذخیره یادداشت»، تمام یادداشت‌هایتان یکجا اینجا فهرست می‌شوند.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {notedEntries.map(({ lessonId, lesson, note }) => {
                  const mod = moduleMap.get(lesson.moduleId);
                  return (
                    <Card key={lessonId} className="p-4 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                              {mod?.title}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              سطح {LEVEL_LABELS[lesson.level]}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => saveLessonNote(lessonId, '')}
                            title="حذف یادداشت"
                            aria-label="حذف یادداشت درس"
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openLesson(lesson.id)}
                          className="block w-full text-right group"
                        >
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-400">
                            {lesson.title}
                          </h3>
                        </button>

                        <div
                          onClick={() => openLesson(lesson.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') openLesson(lesson.id);
                          }}
                          className="cursor-pointer rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-xs leading-6 text-slate-800 whitespace-pre-wrap dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-slate-200"
                        >
                          {note.text}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          ذخیره: {formatPersianDate(note.updatedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openLesson(lesson.id)}
                          className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-sky-400"
                        >
                          <span>ورود به درس و ویرایش</span>
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </HorizontalPager>
    </div>
  );
};
