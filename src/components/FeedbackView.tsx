import React, { useState } from 'react';
import { Lock, MessageSquarePlus, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudentFeedbackItem } from '../types/icdl';
import { formatPersianDateTime, toPersianDigits } from '../utils/assets';
import { Card, PageHeader } from './CommonUI';

const CATEGORIES: StudentFeedbackItem['category'][] = [
  'پیشنهاد آموزشی',
  'درخواست درس یا ویدیو',
  'گزارش خطا',
  'سایر',
];

export const FeedbackView: React.FC = () => {
  const { activeProfile, feedbackItems, submitStudentFeedback } = useApp();
  const [category, setCategory] = useState<StudentFeedbackItem['category']>('پیشنهاد آموزشی');
  const [message, setMessage] = useState('');

  const mySubmissions = feedbackItems.filter((f) => f.profileId === activeProfile?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) return;
    submitStudentFeedback(category, message.trim());
    setMessage('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="ثبت نظرات و پیشنهادات مهارت‌جو"
        subtitle="پیشنهاد، درخواست درس یا گزارش خطا را برای بهبود محتوای آموزشی سامانه ثبت کنید."
      />

      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-xs text-sky-900 dark:text-sky-100">
          <Lock className="w-4 h-4 shrink-0 mt-0.5 text-sky-700 dark:text-sky-300" />
          <p className="leading-relaxed">
            نظرات و پیشنهادات ثبت‌شده در این بخش به‌صورت خصوصی در سامانه ذخیره می‌شوند تا برای ارتقای کیفیت درس‌ها استفاده شوند؛ سایر مهارت‌جویان به پیام‌های شما دسترسی ندارند. همچنین تصحیح و ارزیابی آزمون‌ها به‌صورت کاملاً خودکار توسط سیستم هوشمند برنامه انجام می‌شود.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              موضوع پیام
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border ${
                    category === cat
                      ? 'bg-sky-700 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              متن نظر یا پیشنهاد شما
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="پیشنهاد خود درباره درس‌ها، ویدیوها، آزمون‌ها یا بخش‌های دیگر را بنویسید..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={message.trim().length < 5}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold disabled:opacity-50 inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>ثبت نظر و پیشنهاد</span>
          </button>
        </form>
      </Card>

      <Card className="p-4 sm:p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquarePlus className="w-4 h-4 text-sky-600" />
          <span>پیام‌های ارسال‌شده شما ({toPersianDigits(mySubmissions.length)})</span>
        </h2>

        {mySubmissions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
            هنوز نظر یا پیشنهادی ارسال نکرده‌اید.
          </p>
        ) : (
          <div className="space-y-2.5">
            {mySubmissions.map((fb) => (
              <div
                key={fb.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{fb.category}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatPersianDateTime(fb.createdAt)} ·{' '}
                    <span className={fb.reviewedByOwner ? 'text-emerald-600 font-semibold' : 'text-amber-600'}>
                      {fb.reviewedByOwner ? 'بررسی‌شده در سامانه' : 'ثبت‌شده در سامانه'}
                    </span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{fb.message}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
