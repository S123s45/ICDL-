import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Bold,
  Download,
  FileText,
  Forward,
  Globe,
  History,
  Home,
  Inbox,
  Italic,
  Lock,
  Mail,
  MoreVertical,
  Paperclip,
  Plus,
  Reply,
  ReplyAll,
  RotateCw,
  Search,
  Send,
  Star,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { toPersianDigits } from '../../utils/assets';
import { SimSnapshot } from './types';

type EmailFolder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'spam' | 'trash';

interface EmailItem {
  id: string;
  from: string;
  to: string;
  cc?: string;
  subject: string;
  body: string;
  attachment?: string;
  date: string;
  folder: EmailFolder;
  starred?: boolean;
}

export const InternetEmailSim: React.FC<{ onSnapshot: (snap: SimSnapshot) => void }> = ({ onSnapshot }) => {
  const [tab, setTab] = useState<'browser' | 'email'>('browser');
  const [extraTabs, setExtraTabs] = useState<{ id: string; title: string; url: string }[]>([]);
  const [activeExtraId, setActiveExtraId] = useState<string | null>(null);
  const [incognito, setIncognito] = useState(false);

  // Chrome browser state
  const [historyStack, setHistoryStack] = useState<string[]>(['https://www.google.com']);
  const [historyIdx, setHistoryIdx] = useState(0);
  const currentUrl = historyStack[historyIdx] || 'https://www.google.com';
  const [urlInput, setUrlInput] = useState('https://www.google.com');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>(['https://www.google.com', 'https://academy.icdl.local']);
  const [showHistory, setShowHistory] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [downloads, setDownloads] = useState<string[]>(['ICDL_Syllabus.pdf']);
  const [menuOpen, setMenuOpen] = useState(false);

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
      starred: true,
    },
    {
      id: 'em-2',
      from: 'student@icdl-academy.ir',
      to: 'team@icdl-academy.ir',
      subject: 'پیش‌نویس گزارش هفتگی',
      body: 'این پیام به عنوان پیش‌نویس ذخیره شده است.',
      date: 'دیروز',
      folder: 'drafts',
    },
  ]);
  const [emailView, setEmailView] = useState<EmailFolder | 'compose'>('inbox');
  const [activeEmailId, setActiveEmailId] = useState<string | null>('em-1');
  const [toAddr, setToAddr] = useState('');
  const [ccAddr, setCcAddr] = useState('');
  const [bccAddr, setBccAddr] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [composeFmt, setComposeFmt] = useState<{ b: boolean; i: boolean; u: boolean }>({ b: false, i: false, u: false });
  const [attachmentName, setAttachmentName] = useState('');
  const [emailStatus, setEmailStatus] = useState('');

  // Grading metrics (preserved verbatim)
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
        setShowDownloads(false);
        logAction('refreshed');
      } else if (s === 'Ctrl+H' && tab === 'browser') {
        setShowHistory(true);
        setShowDownloads(false);
        setHistoryViewed(true);
        logAction('history');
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

  const navigateTo = (raw: string) => {
    const cleaned = raw.trim() || 'https://www.google.com';
    const full = cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
    if (!incognito) {
      const nextStack = [...historyStack.slice(0, historyIdx + 1), full];
      setHistoryStack(nextStack);
      setHistoryIdx(nextStack.length - 1);
    }
    setUrlInput(full);
    setShowHistory(false);
    setShowDownloads(false);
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
      prev.includes(currentUrl) ? prev.filter((b) => b !== currentUrl) : [currentUrl, ...prev],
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

  const filteredEmails = emails.filter((e) =>
    emailView === 'starred' ? Boolean(e.starred) : e.folder === emailView,
  );
  const activeEmail = emails.find((e) => e.id === activeEmailId);

  return (
    <div
      className={`relative flex h-full flex-col overflow-hidden ${
        incognito ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100'
      }`}
    >
      {/* Chrome Tab Strip */}
      <div
        dir="ltr"
        className={`flex items-end gap-1 overflow-x-auto px-2 pt-1.5 text-xs ${
          incognito ? 'bg-slate-950' : 'bg-slate-200 dark:bg-slate-800'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setTab('browser');
            setActiveExtraId(null);
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-t-lg px-3 py-1.5 font-semibold transition ${
            tab === 'browser' && !activeExtraId
              ? incognito
                ? 'bg-slate-800 text-white'
                : 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
              : 'text-slate-500 hover:bg-white/40 dark:text-slate-300'
          }`}
        >
          <Globe className="h-3.5 w-3.5 text-blue-600" />
          <span>{incognito ? 'Incognito Tab' : 'Google — New Tab'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('email');
            setActiveExtraId(null);
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-t-lg px-3 py-1.5 font-semibold transition ${
            tab === 'email'
              ? incognito
                ? 'bg-slate-800 text-white'
                : 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
              : 'text-slate-500 hover:bg-white/40 dark:text-slate-300'
          }`}
        >
          <Mail className="h-3.5 w-3.5 text-rose-600" />
          <span>Gmail / ایمیل</span>
        </button>
        {extraTabs.map((xt) => (
          <div
            key={xt.id}
            onClick={() => {
              setTab('browser');
              setActiveExtraId(xt.id);
              setUrlInput(xt.url);
            }}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-t-lg px-2.5 py-1.5 font-semibold transition ${
              tab === 'browser' && activeExtraId === xt.id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                : 'text-slate-500 hover:bg-white/40 dark:text-slate-300'
            }`}
          >
            <Globe className="h-3 w-3 text-slate-500" />
            <span className="max-w-[90px] truncate">{xt.title}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExtraTabs((p) => p.filter((t) => t.id !== xt.id));
                if (activeExtraId === xt.id) setActiveExtraId(null);
              }}
              className="rounded-full p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            const id = `tab_${Date.now()}`;
            setExtraTabs((p) => [...p, { id, title: `New Tab ${p.length + 1}`, url: 'https://www.google.com' }]);
            setTab('browser');
            setActiveExtraId(id);
            setUrlInput('https://www.google.com');
          }}
          className="mb-1 ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-white/60 dark:text-slate-300"
          title="New Tab"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {tab === 'browser' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Chrome Toolbar */}
          <form
            dir="ltr"
            onSubmit={(e) => {
              e.preventDefault();
              navigateTo(urlInput);
            }}
            className={`relative flex items-center gap-1 border-b px-2 py-1.5 ${
              incognito ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
            }`}
          >
            <button
              type="button"
              disabled={historyIdx <= 0}
              onClick={() => {
                const idx = Math.max(0, historyIdx - 1);
                setHistoryIdx(idx);
                setUrlInput(historyStack[idx]);
              }}
              className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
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
              className="rounded-full p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700"
              title="Forward"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHistory(false);
                setShowDownloads(false);
              }}
              className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Reload (F5)"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('https://www.google.com')}
              className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Home"
            >
              <Home className="h-3.5 w-3.5" />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 dark:border-slate-700 dark:bg-slate-900">
              <Lock className="h-3 w-3 shrink-0 text-emerald-600" />
              <input
                type="text"
                dir="ltr"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="font-mono-code min-w-0 flex-1 bg-transparent text-xs focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={toggleBookmark}
              title="Bookmark this tab"
              className={`rounded-full p-1.5 ${
                bookmarks.includes(currentUrl) ? 'text-amber-500' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Star className="h-3.5 w-3.5" fill={bookmarks.includes(currentUrl) ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHistory((v) => !v);
                setShowDownloads(false);
                setHistoryViewed(true);
                logAction('history');
              }}
              title="History (Ctrl+H)"
              className={`rounded-full p-1.5 ${
                showHistory ? 'bg-blue-100 text-blue-700' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <History className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              title="Customize and control Google Chrome"
              className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {menuOpen && (
              <div className="absolute top-10 right-2 z-20 w-52 rounded-lg border border-slate-300 bg-white py-1 text-xs text-slate-800 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIncognito((v) => !v);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>New Incognito window</span>
                  <span className="text-[10px] text-slate-400">Ctrl+Shift+N</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowHistory(true);
                    setShowDownloads(false);
                    setHistoryViewed(true);
                    logAction('history');
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>History</span>
                  <span className="text-[10px] text-slate-400">Ctrl+H</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloads(true);
                    setShowHistory(false);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>Downloads</span>
                  <span className="text-[10px] text-slate-400">Ctrl+J</span>
                </button>
                <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => {
                    setHistoryStack(['https://www.google.com']);
                    setHistoryIdx(0);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  Clear browsing data
                </button>
              </div>
            )}
          </form>

          {/* Bookmarks Bar */}
          <div
            dir="ltr"
            className={`flex flex-wrap items-center gap-1.5 border-b px-3 py-1 text-[10px] ${
              incognito ? 'border-slate-700 bg-slate-800/80' : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            {bookmarks.map((bm) => (
              <button
                key={bm}
                type="button"
                onClick={() => navigateTo(bm)}
                className="font-mono-code rounded px-2 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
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
            ) : showDownloads ? (
              <div className="mx-auto max-w-lg space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>دانلودها (Downloads)</span>
                  <button
                    type="button"
                    onClick={() => setDownloads((d) => [`Guide_${d.length + 1}.pdf`, ...d])}
                    className="inline-flex items-center gap-1 rounded bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white"
                  >
                    <Download className="h-3 w-3" />
                    دانلود نمونه
                  </button>
                </div>
                {downloads.map((f, i) => (
                  <div key={`${f}-${i}`} className="flex items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                    <FileText className="h-3.5 w-3.5 text-blue-600" />
                    <span className="font-mono-code">{f}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mx-auto max-w-xl space-y-4 pt-4 text-center">
                {incognito && (
                  <div className="rounded-xl bg-slate-800 px-3 py-2 text-xs text-slate-200">
                    شما در حالت ناشناس (Incognito) هستید — تاریخچه مرورگر ذخیره نمی‌شود.
                  </div>
                )}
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
                      className="w-full rounded-full border border-slate-300 bg-white py-2 pr-9 pl-4 text-xs text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    جستجو
                  </button>
                </form>
                {searchResults.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-right dark:border-slate-800 dark:bg-slate-900">
                    {searchResults.map((res) => (
                      <div key={res} className="flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
                        <span>{res}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDownloads((d) => [`ICDL_${d.length + 1}.pdf`, ...d]);
                            setShowDownloads(true);
                          }}
                          className="shrink-0 rounded border border-blue-300 px-2 py-0.5 text-[10px] hover:bg-blue-100"
                        >
                          دانلود PDF
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {/* Email Folders Sidebar */}
          <div className="hidden w-36 shrink-0 flex-col gap-1 border-l border-slate-200 bg-slate-50 p-2 text-xs sm:flex dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setEmailView('compose')}
              className="mb-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-700 px-2.5 py-2 font-bold text-white"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Compose</span>
            </button>
            {(
              [
                { id: 'inbox', label: 'Inbox', icon: Inbox },
                { id: 'starred', label: 'Starred', icon: Star },
                { id: 'sent', label: 'Sent', icon: Send },
                { id: 'drafts', label: 'Drafts', icon: FileText },
                { id: 'spam', label: 'Spam', icon: AlertOctagon },
                { id: 'trash', label: 'Trash', icon: Trash2 },
              ] as const
            ).map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setEmailView(f.id)}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-right font-medium ${
                    emailView === f.id
                      ? 'bg-blue-100 font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-200'
                      : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-3 overflow-auto p-3">
            {emailStatus && (
              <div className="rounded bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{emailStatus}</div>
            )}

            {emailView === 'compose' ? (
              <form
                onSubmit={handleSendEmail}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={toAddr}
                    onChange={(e) => setToAddr(e.target.value)}
                    placeholder="To"
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={ccAddr}
                    onChange={(e) => {
                      setCcAddr(e.target.value);
                      if (e.target.value.trim()) setEmailCcOrBccUsed(true);
                    }}
                    placeholder="CC"
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={bccAddr}
                    onChange={(e) => {
                      setBccAddr(e.target.value);
                      if (e.target.value.trim()) setEmailCcOrBccUsed(true);
                    }}
                    placeholder="BCC"
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950"
                  />
                </div>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:bg-slate-950"
                />
                <div dir="ltr" className="flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => setComposeFmt((p) => ({ ...p, b: !p.b }))}
                    className={`rounded p-1 ${composeFmt.b ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-100'}`}
                  >
                    <Bold className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposeFmt((p) => ({ ...p, i: !p.i }))}
                    className={`rounded p-1 ${composeFmt.i ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-100'}`}
                  >
                    <Italic className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposeFmt((p) => ({ ...p, u: !p.u }))}
                    className={`rounded p-1 ${composeFmt.u ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-100'}`}
                  >
                    <Underline className="h-3 w-3" />
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="متن ایمیل..."
                  style={{
                    fontWeight: composeFmt.b ? 700 : 400,
                    fontStyle: composeFmt.i ? 'italic' : 'normal',
                    textDecoration: composeFmt.u ? 'underline' : 'none',
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs dark:bg-slate-950"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentName('ICDL_Report.pdf');
                      setEmailAttachmentAdded(true);
                      logAction('attached');
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:bg-slate-950"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                    <span>{attachmentName || 'Attach File'}</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="space-y-1 sm:col-span-5">
                  {filteredEmails.length === 0 ? (
                    <div className="rounded border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400">
                      این پوشه خالی است.
                    </div>
                  ) : (
                    filteredEmails.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveEmailId(m.id)}
                        className={`w-full rounded border p-2 text-right text-xs ${
                          activeEmailId === m.id
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                            : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <div className="font-bold">{m.subject}</div>
                        <div className="text-[10px] text-slate-500">{emailView === 'sent' ? m.to : m.from}</div>
                      </button>
                    ))
                  )}
                </div>
                <div className="rounded border border-slate-200 p-3 text-xs sm:col-span-7 dark:border-slate-800">
                  {activeEmail ? (
                    <div className="space-y-2">
                      <div className="font-bold">{activeEmail.subject}</div>
                      <p className="whitespace-pre-line leading-6">{activeEmail.body}</p>
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setToAddr(activeEmail.from);
                            setSubject(`پاسخ: ${activeEmail.subject}`);
                            setEmailView('compose');
                            setEmailReplied(true);
                            logAction('email_reply');
                          }}
                          className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-1 font-bold text-white"
                        >
                          <Reply className="h-3.5 w-3.5" />
                          <span>Reply</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setToAddr(activeEmail.from);
                            setCcAddr('team@icdl-academy.ir');
                            setEmailCcOrBccUsed(true);
                            setSubject(`پاسخ: ${activeEmail.subject}`);
                            setEmailView('compose');
                            setEmailReplied(true);
                            logAction('email_reply_all');
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold"
                        >
                          <ReplyAll className="h-3.5 w-3.5" />
                          <span>Reply All</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setToAddr('');
                            setSubject(`Fwd: ${activeEmail.subject}`);
                            setBody(activeEmail.body);
                            setEmailView('compose');
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold"
                        >
                          <Forward className="h-3.5 w-3.5" />
                          <span>Forward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEmails((p) =>
                              p.map((e) => (e.id === activeEmail.id ? { ...e, folder: 'spam' } : e)),
                            );
                            setEmailStatus('ایمیل به پوشه Spam منتقل شد.');
                          }}
                          className="inline-flex items-center gap-1 rounded border border-amber-300 px-2.5 py-1 font-semibold text-amber-700"
                        >
                          <AlertOctagon className="h-3.5 w-3.5" />
                          <span>Mark as Spam</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-400">ایمیلی انتخاب کنید.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
