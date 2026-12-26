import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  History,
  Inbox,
  Mail,
  Paperclip,
  Reply,
  RotateCw,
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

  // Chrome browser state
  const [historyStack, setHistoryStack] = useState<string[]>(['https://www.google.com']);
  const [historyIdx, setHistoryIdx] = useState(0);
  const currentUrl = historyStack[historyIdx] || 'https://www.google.com';
  const [urlInput, setUrlInput] = useState('https://www.google.com');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>(['https://www.google.com', 'https://academy.icdl.local']);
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
    const onShortcut = (ev: Event) => {
      const s = (ev as CustomEvent<{ shortcut?: string }>).detail?.shortcut;
      if (s === 'F5' && tab === 'browser') {
        setShowHistory(false);
        logAction('refreshed');
      }
    };
    window.addEventListener('icdl-sim-shortcut', onShortcut);
    return () => window.removeEventListener('icdl-sim-shortcut', onShortcut);
  }, [tab]);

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
  }, [actions, navigatedUrl, bookmarkAdded, historyViewed, webSearched, emailSent, emailCcOrBccUsed, emailAttachmentAdded, emailReplied, onSnapshot]);

  const navigateTo = (raw: string) => {
    const cleaned = raw.trim() || 'https://www.google.com';
    const full = cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
    const nextStack = [...historyStack.slice(0, historyIdx + 1), full];
    setHistoryStack(nextStack);
    setHistoryIdx(nextStack.length - 1);
    setUrlInput(full);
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
    setBookmarks((prev) => (prev.includes(currentUrl) ? prev.filter((b) => b !== currentUrl) : [currentUrl, ...prev]));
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

  const activeEmail = emails.find((e) => e.id === activeEmailId);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Chrome Tab Strip */}
      <div dir="ltr" className="flex items-end gap-1 bg-slate-200 px-2 pt-1.5 text-xs dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab('browser')}
          className={`inline-flex items-center gap-1.5 rounded-t-lg px-3 py-1.5 font-semibold transition ${
            tab === 'browser' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white' : 'text-slate-600 hover:bg-white/60 dark:text-slate-300'
          }`}
        >
          <Globe className="h-3.5 w-3.5 text-blue-600" />
          <span>Google — New Tab</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('email')}
          className={`inline-flex items-center gap-1.5 rounded-t-lg px-3 py-1.5 font-semibold transition ${
            tab === 'email' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white' : 'text-slate-600 hover:bg-white/60 dark:text-slate-300'
          }`}
        >
          <Mail className="h-3.5 w-3.5 text-rose-600" />
          <span>Gmail / ایمیل</span>
        </button>
      </div>

      {tab === 'browser' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Chrome Toolbar (Back/Forward/Refresh/URL/Bookmark/History) */}
          <form
            dir="ltr"
            onSubmit={(e) => {
              e.preventDefault();
              navigateTo(urlInput);
            }}
            className="flex items-center gap-1.5 border-b border-slate-200 bg-white px-2 py-1.5 dark:border-slate-800 dark:bg-slate-950"
          >
            <button
              type="button"
              disabled={historyIdx <= 0}
              onClick={() => {
                const idx = Math.max(0, historyIdx - 1);
                setHistoryIdx(idx);
                setUrlInput(historyStack[idx]);
              }}
              className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
              title="Back"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={historyIdx >= historyStack.length - 1}
              onClick={() => {
                const idx = Math.min(historyStack.length - 1, historyIdx + 1);
                setHistoryIdx(idx);
                setUrlInput(historyStack[idx]);
              }}
              className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
              title="Forward"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Refresh (F5)"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <input
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="font-mono-code min-w-0 flex-1 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={toggleBookmark}
              title="Bookmark this tab"
              className={`rounded-full p-1.5 ${bookmarks.includes(currentUrl) ? 'text-amber-500' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <Star className="h-3.5 w-3.5" fill={bookmarks.includes(currentUrl) ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHistory((v) => !v);
                setHistoryViewed(true);
                logAction('history');
              }}
              title="History"
              className={`rounded-full p-1.5 ${showHistory ? 'bg-blue-100 text-blue-700' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <History className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Bookmarks Bar */}
          <div dir="ltr" className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3 py-1 text-[10px] dark:border-slate-800 dark:bg-slate-900">
            {bookmarks.map((bm) => (
              <button
                key={bm}
                type="button"
                onClick={() => navigateTo(bm)}
                className="font-mono-code rounded px-2 py-0.5 text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {bm.replace('https://', '')}
              </button>
            ))}
          </div>

          {/* Browser Viewport */}
          <div className="flex-1 overflow-auto p-4">
            {showHistory ? (
              <div className="mx-auto max-w-lg space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-bold">تاریخچه بازدیدها ({toPersianDigits(historyStack.length)})</div>
                {historyStack.map((h, i) => (
                  <div key={`${h}-${i}`} className="font-mono-code text-xs text-slate-600 dark:text-slate-300">
                    • {h}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mx-auto max-w-xl space-y-4 pt-4 text-center">
                <div dir="ltr" className="text-4xl font-extrabold tracking-tight select-none">
                  <span className="text-blue-600">G</span>
                  <span className="text-red-500">o</span>
                  <span className="text-amber-500">o</span>
                  <span className="text-blue-600">g</span>
                  <span className="text-green-600">l</span>
                  <span className="text-red-500">e</span>
                </div>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="جستجو در گوگل..."
                      className="w-full rounded-full border border-slate-300 bg-white py-2 pr-9 pl-4 text-xs shadow-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <button type="submit" className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">
                    جستجو
                  </button>
                </form>
                {searchResults.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-right dark:border-slate-800 dark:bg-slate-900">
                    {searchResults.map((res) => (
                      <div key={res} className="text-xs font-semibold text-blue-700 dark:text-blue-400">{res}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setEmailView('compose')} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white">
              <Mail className="h-3.5 w-3.5" />
              <span>Compose</span>
            </button>
            <button type="button" onClick={() => setEmailView('inbox')} className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${emailView === 'inbox' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-300'}`}>
              <Inbox className="h-3.5 w-3.5" />
              <span>Inbox</span>
            </button>
            <button type="button" onClick={() => setEmailView('sent')} className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${emailView === 'sent' ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-300'}`}>
              <Send className="h-3.5 w-3.5" />
              <span>Sent</span>
            </button>
          </div>
          {emailStatus && <div className="rounded bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{emailStatus}</div>}

          {emailView === 'compose' ? (
            <form onSubmit={handleSendEmail} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid grid-cols-3 gap-2">
                <input type="text" dir="ltr" value={toAddr} onChange={(e) => setToAddr(e.target.value)} placeholder="To" className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950" />
                <input type="text" dir="ltr" value={ccAddr} onChange={(e) => { setCcAddr(e.target.value); if (e.target.value.trim()) setEmailCcOrBccUsed(true); }} placeholder="CC" className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950" />
                <input type="text" dir="ltr" value={bccAddr} onChange={(e) => { setBccAddr(e.target.value); if (e.target.value.trim()) setEmailCcOrBccUsed(true); }} placeholder="BCC" className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950" />
              </div>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950" />
              <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="متن ایمیل..." className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs dark:bg-slate-950" />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentName('ICDL_Report.pdf');
                    setEmailAttachmentAdded(true);
                    logAction('attached');
                  }}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>{attachmentName || 'Attach File'}</span>
                </button>
                <button type="submit" className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white">
                  <Send className="h-3.5 w-3.5" />
                  <span>ارسال</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="space-y-1 sm:col-span-5">
                {emails.filter((e) => e.folder === emailView).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveEmailId(m.id)}
                    className={`w-full rounded border p-2 text-right text-xs ${activeEmailId === m.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-slate-50'}`}
                  >
                    <div className="font-bold">{m.subject}</div>
                    <div className="text-[10px] text-slate-500">{emailView === 'inbox' ? m.from : m.to}</div>
                  </button>
                ))}
              </div>
              <div className="rounded border border-slate-200 p-3 text-xs sm:col-span-7">
                {activeEmail && activeEmail.folder === emailView ? (
                  <div className="space-y-2">
                    <div className="font-bold">{activeEmail.subject}</div>
                    <p className="whitespace-pre-line leading-6">{activeEmail.body}</p>
                    {emailView === 'inbox' && (
                      <button
                        type="button"
                        onClick={() => {
                          setToAddr(activeEmail.from);
                          setSubject(`پاسخ: ${activeEmail.subject}`);
                          setEmailView('compose');
                          setEmailReplied(true);
                          logAction('email_reply');
                        }}
                        className="inline-flex items-center gap-1 rounded bg-blue-700 px-3 py-1 font-bold text-white"
                      >
                        <Reply className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-slate-400">ایمیلی انتخاب کنید.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
