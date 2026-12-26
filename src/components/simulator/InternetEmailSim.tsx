import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Globe,
  History,
  Inbox,
  Mail,
  Paperclip,
  Reply,
  Search,
  Send,
  Star,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

interface EmailItem {
  id: string;
  from: string;
  to: string;
  cc?: string;
  subject: string;
  body: string;
  attachment?: string;
  date: string;
  folder: 'inbox' | 'sent';
}

export const InternetEmailSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [tab, setTab] = useState<'browser' | 'email'>('browser');

  // Browser state
  const [urlInput, setUrlInput] = useState('https://academy.icdl.local');
  const [currentUrl, setCurrentUrl] = useState('https://academy.icdl.local');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>(['https://academy.icdl.local']);
  const [historyList, setHistoryList] = useState<string[]>(['https://academy.icdl.local']);
  const [showHistory, setShowHistory] = useState(false);

  // Email state
  const [emails, setEmails] = useState<EmailItem[]>([
    {
      id: 'em-1',
      from: 'instructor@icdl-academy.ir',
      to: 'student@icdl-academy.ir',
      subject: 'خوش‌آمدید به کارگاه اینترنت و ایمیل',
      body: 'سلام مهارت‌جوی عزیز، لطفاً به این ایمیل پاسخ دهید یا یک ایمیل جدید با پیوست و CC ارسال نمایید.',
      date: 'امروز، ۱۰:۳۰',
      folder: 'inbox',
    },
  ]);
  const [emailView, setEmailView] = useState<'inbox' | 'sent' | 'compose'>('inbox');
  const [activeEmailId, setActiveEmailId] = useState<string | null>('em-1');
  const [toAddr, setToAddr] = useState('');
  const [ccAddr, setCcAddr] = useState('');
  const [bccAddr, setBccAddr] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [emailStatus, setEmailStatus] = useState('');

  // Metrics
  const [navigatedUrl, setNavigatedUrl] = useState(false);
  const [bookmarkAdded, setBookmarkAdded] = useState(false);
  const [historyViewed, setHistoryViewed] = useState(false);
  const [webSearched, setWebSearched] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailCcOrBccUsed, setEmailCcOrBccUsed] = useState(false);
  const [emailAttachmentAdded, setEmailAttachmentAdded] = useState(false);
  const [emailReplied, setEmailReplied] = useState(false);
  const [actions, setActions] = useState<string[]>([]);

  const logAction = (tag: string) => setActions((p) => (p.includes(tag) ? p : [...p, tag]));

  useEffect(() => {
    onSnapshot({
      moduleId: 'online-essentials',
      actions,
      metrics: {
        navigatedUrl,
        bookmarkAdded,
        historyViewed,
        webSearched,
        emailSent,
        emailCcOrBccUsed,
        emailAttachmentAdded,
        emailReplied,
      },
    });
  }, [
    actions,
    navigatedUrl,
    bookmarkAdded,
    historyViewed,
    webSearched,
    emailSent,
    emailCcOrBccUsed,
    emailAttachmentAdded,
    emailReplied,
    onSnapshot,
  ]);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim() || 'https://example.com';
    const full = cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
    setCurrentUrl(full);
    setUrlInput(full);
    setHistoryList((prev) => [full, ...prev.filter((h) => h !== full)]);
    setShowHistory(false);
    setNavigatedUrl(true);
    logAction('navigated');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchResults([
      `نتیجه ۱: آموزش جامع ${q} — استاندارد رسمی ICDL`,
      `نتیجه ۲: راهنمای گام‌به‌گام و میانبرهای کاربردی ${q}`,
      `نتیجه ۳: پرسش‌های پرتکرار آزمون عملی درباره ${q}`,
    ]);
    setWebSearched(true);
    logAction('searched');
  };

  const toggleBookmark = () => {
    setBookmarks((prev) =>
      prev.includes(currentUrl) ? prev.filter((b) => b !== currentUrl) : [currentUrl, ...prev]
    );
    setBookmarkAdded(true);
    logAction('bookmarked');
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toAddr.trim()) {
      setEmailStatus('لطفاً آدرس گیرنده (To) را وارد کنید.');
      return;
    }
    const newMail: EmailItem = {
      id: `em_${Date.now()}`,
      from: 'student@icdl-academy.ir',
      to: toAddr.trim(),
      cc: [ccAddr.trim(), bccAddr.trim()].filter(Boolean).join(', ') || undefined,
      subject: subject.trim() || '(بدون موضوع)',
      body: body.trim(),
      attachment: attachmentName || undefined,
      date: 'همین الان',
      folder: 'sent',
    };
    setEmails((prev) => [newMail, ...prev]);
    setEmailSent(true);
    if (ccAddr.trim() || bccAddr.trim()) setEmailCcOrBccUsed(true);
    if (attachmentName) setEmailAttachmentAdded(true);
    if (subject.startsWith('پاسخ:') || subject.startsWith('Re:')) setEmailReplied(true);
    logAction('email_sent');
    setToAddr('');
    setCcAddr('');
    setBccAddr('');
    setSubject('');
    setBody('');
    setAttachmentName('');
    setEmailView('sent');
    setEmailStatus('✅ ایمیل با موفقیت ارسال و در پوشه ارسال‌شده ذخیره شد.');
  };

  const startReply = (mail: EmailItem) => {
    setToAddr(mail.from);
    setSubject(`پاسخ: ${mail.subject}`);
    setBody(`\n\n--- در پاسخ به پیام قبلی ---\n${mail.body}`);
    setEmailView('compose');
    setEmailReplied(true);
    logAction('email_reply');
  };

  const activeEmail = emails.find((e) => e.id === activeEmailId);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
      {/* Top App Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-100 p-2.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setTab('browser')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            tab === 'browser' ? 'bg-sky-700 text-white' : 'bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>مرورگر وب (Browser)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('email')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            tab === 'email' ? 'bg-sky-700 text-white' : 'bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Mail className="h-4 w-4" />
          <span>ایمیل (Email Client)</span>
        </button>
      </div>

      {tab === 'browser' ? (
        <div className="p-3 sm:p-4 space-y-3">
          {/* Address bar */}
          <form onSubmit={handleNavigate} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowHistory((v) => !v);
                setHistoryViewed(true);
                logAction('history');
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium ${
                showHistory ? 'border-sky-600 bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200' : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>تاریخچه</span>
            </button>
            <input
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://..."
              className="font-mono-code min-w-[160px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white">
              <ArrowRight className="h-3.5 w-3.5" />
              <span>رفتن</span>
            </button>
            <button
              type="button"
              onClick={toggleBookmark}
              title="افزودن به بوکمارک"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-bold ${
                bookmarks.includes(currentUrl)
                  ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              <span>بوکمارک</span>
            </button>
          </form>

          {/* Bookmarks Strip */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-2 text-[11px] dark:border-slate-800">
            <span className="font-bold text-slate-500">نشانک‌ها:</span>
            {bookmarks.map((bm) => (
              <button
                key={bm}
                type="button"
                onClick={() => {
                  setCurrentUrl(bm);
                  setUrlInput(bm);
                }}
                className="font-mono-code rounded-md bg-slate-100 px-2 py-0.5 text-sky-700 hover:bg-sky-50 dark:bg-slate-800 dark:text-sky-300"
              >
                {bm.replace('https://', '')}
              </button>
            ))}
          </div>

          {showHistory ? (
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-bold">تاریخچه صفحات بازدیدشده ({toPersianDigits(historyList.length)})</div>
              {historyList.map((h) => (
                <div key={h} className="font-mono-code text-xs text-slate-600 dark:text-slate-300">
                  • {h}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="text-center">
                <div className="text-xs font-mono-code text-slate-500">{currentUrl}</div>
                <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  موتور جستجوی آزمایشگاه ICDL
                </div>
              </div>
              <form onSubmit={handleSearch} className="mx-auto flex max-w-md gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="عبارت مورد نظر را جستجو کنید..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-8 pl-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <button type="submit" className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white">
                  جستجو
                </button>
              </form>
              {searchResults.length > 0 && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
                  {searchResults.map((res) => (
                    <div key={res} className="text-xs font-medium text-sky-800 dark:text-sky-300">
                      {res}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEmailView('compose')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>ایمیل جدید (Compose)</span>
            </button>
            <button
              type="button"
              onClick={() => setEmailView('inbox')}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                emailView === 'inbox' ? 'border-sky-600 bg-sky-50 text-sky-800 dark:bg-sky-950/50' : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <Inbox className="h-3.5 w-3.5" />
              <span>صندوق ورودی</span>
            </button>
            <button
              type="button"
              onClick={() => setEmailView('sent')}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                emailView === 'sent' ? 'border-sky-600 bg-sky-50 text-sky-800 dark:bg-sky-950/50' : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              <span>ارسال‌شده</span>
            </button>
          </div>

          {emailStatus && (
            <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              {emailStatus}
            </div>
          )}

          {emailView === 'compose' ? (
            <form onSubmit={handleSendEmail} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  dir="ltr"
                  value={toAddr}
                  onChange={(e) => setToAddr(e.target.value)}
                  placeholder="To (گیرنده): user@example.com"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={ccAddr}
                  onChange={(e) => {
                    setCcAddr(e.target.value);
                    if (e.target.value.trim()) setEmailCcOrBccUsed(true);
                  }}
                  placeholder="CC (رونوشت)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={bccAddr}
                  onChange={(e) => {
                    setBccAddr(e.target.value);
                    if (e.target.value.trim()) setEmailCcOrBccUsed(true);
                  }}
                  placeholder="BCC (رونوشت مخفی)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="موضوع ایمیل (Subject)..."
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="متن ایمیل را اینجا بنویسید..."
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentName('ICDL_Report.pdf');
                    setEmailAttachmentAdded(true);
                    logAction('attached');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>{attachmentName ? `پیوست: ${attachmentName}` : 'پیوست فایل'}</span>
                </button>
                <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white">
                  <Send className="h-3.5 w-3.5" />
                  <span>ارسال ایمیل</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="space-y-1.5 md:col-span-5">
                {emails
                  .filter((e) => e.folder === emailView)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveEmailId(m.id)}
                      className={`w-full rounded-xl border p-2.5 text-right text-xs ${
                        activeEmailId === m.id
                          ? 'border-sky-600 bg-sky-50 dark:border-sky-500 dark:bg-sky-950/50'
                          : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white">{m.subject}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{emailView === 'inbox' ? m.from : m.to}</div>
                    </button>
                  ))}
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 text-xs md:col-span-7 dark:border-slate-800">
                {activeEmail && activeEmail.folder === emailView ? (
                  <div className="space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">{activeEmail.subject}</div>
                    <div className="text-[11px] text-slate-500">
                      از: {activeEmail.from} · به: {activeEmail.to}
                      {activeEmail.cc ? ` · CC: ${activeEmail.cc}` : ''}
                    </div>
                    <p className="whitespace-pre-line leading-6 text-slate-700 dark:text-slate-300">{activeEmail.body}</p>
                    {activeEmail.attachment && (
                      <div className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-mono-code dark:bg-slate-800">
                        <Paperclip className="h-3 w-3" />
                        {activeEmail.attachment}
                      </div>
                    )}
                    {emailView === 'inbox' && (
                      <button
                        type="button"
                        onClick={() => startReply(activeEmail)}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Reply className="h-3.5 w-3.5" />
                        <span>پاسخ (Reply)</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-slate-400">ایمیلی برای نمایش انتخاب کنید.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
