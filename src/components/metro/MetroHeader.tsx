'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import LwedflixLogo from '@/components/LwedflixLogo';
import NotificationBell from '@/components/NotificationBell';
import HistoryButtons from '@/components/HistoryButtons';
import MotionToggle from '@/components/MotionToggle';
import { useNavBadges } from '@/hooks/useNavBadges';
import { useDownloads } from '@/lib/downloads';

interface Pivot {
  label: string;
  href: string;
  /** Also current on these pages: /movie/550 belongs under movies. */
  match?: RegExp;
  badge?: number;
}

/** Labels for pages outside the pivot, shown as the current header. */
const PAGE_LABELS: [RegExp, string][] = [
  [/^\/search/, 'search'],
  [/^\/profile/, 'profile'],
  [/^\/notifications/, 'notifications'],
  [/^\/person\//, 'people'],
  [/^\/p\//, 'post'],
  [/^\/c\//, 'channel'],
  [/^\/admin/, 'moderation'],
  [/^\/login/, 'sign in'],
  [/^\/signup/, 'join'],
];

/**
 * The Metro design's frame (it replaces the sidebar and toolbar): the
 * dot-matrix logo, back/forward, search and the account on top, then the
 * pivot — every section as a huge lowercase word in a row that bleeds off
 * the edge. As on Windows Phone, the current section leads and the others
 * follow it round, dimmed. Doubles as the window's title bar.
 */
const MetroHeader = () => {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { user } = useAuth();
  const { pendingRequests, unreadDms } = useNavBadges(user);
  const { available: canDownload } = useDownloads();
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const header = useRef<HTMLElement>(null);

  // Full-window pages (the Movie Map, the offline player) sit right under
  // the header: they read its height from --metro-header-h (globals.css,
  // .app-stage).
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const publish = () => {
      if (el.offsetHeight) document.documentElement.style.setProperty('--metro-header-h', `${el.offsetHeight}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pivots: Pivot[] = [
    { label: 'home', href: '/' },
    { label: 'movies', href: '/movies', match: /^\/movie\// },
    { label: 'tv shows', href: '/tv', match: /^\/tv\// },
    { label: 'anime', href: '/anime' },
    { label: 'map', href: '/map' },
    { label: 'party', href: '/watch', match: /^\/watch\// },
    { label: 'friends', href: '/friends', match: /^\/(u|invite)\//, badge: pendingRequests },
    { label: 'messages', href: '/messages', badge: unreadDms },
    { label: 'watchlist', href: '/watchlist' },
    { label: 'history', href: '/history' },
    ...(canDownload ? [{ label: 'downloads', href: '/downloads', match: /^\/downloads\// }] : []),
    { label: 'settings', href: '/settings' },
  ];

  const current = pivots.findIndex((p) => pathname === p.href || Boolean(p.match?.test(pathname)));
  const ordered = current >= 0 ? [...pivots.slice(current), ...pivots.slice(0, current)] : pivots;
  // Pages outside the pivot still get a header: a known label, else the
  // first part of the address (/downloads → "downloads").
  const pageLabel =
    current < 0
      ? (PAGE_LABELS.find(([re]) => re.test(pathname))?.[1] ?? (pathname.split('/')[1] || 'home').replace(/-/g, ' '))
      : undefined;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    input.current?.blur();
  };

  const initial = (user?.email ?? '?').charAt(0).toUpperCase();

  return (
    <header ref={header} className="metro-header relative z-30 select-none pt-9 pl-20 [-webkit-app-region:drag]">
      <div
        className="flex items-center gap-5"
        // Room for Windows' native window buttons (only set there).
        style={{ paddingRight: 'calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw) + 3rem)' }}
      >
        <Link href="/" aria-label="Lwedflix home" className="[-webkit-app-region:no-drag]">
          <LwedflixLogo className="h-[22px] w-auto" />
        </Link>
        <div className="[-webkit-app-region:no-drag]">
          <HistoryButtons />
        </div>

        <div className="ml-auto flex items-center gap-4 [-webkit-app-region:no-drag]">
          <MotionToggle className="w-10 h-10 border border-[#333] hover:border-white" />
          <form onSubmit={submit} className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8a8a] pointer-events-none" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
              placeholder="search movies, shows, people"
              aria-label="Search"
              className="w-[300px] h-10 bg-transparent border border-[#333] focus:border-white pl-10 pr-3 text-[14px] text-white placeholder:text-[#8a8a8a] outline-none"
            />
          </form>
          {user && <NotificationBell />}
          {user ? (
            <Link href="/profile" className="flex items-center gap-2.5 text-[14px] text-white" aria-label="Your profile">
              <span className="w-8 h-8 rounded-full border-[1.5px] border-white flex items-center justify-center font-[family-name:var(--font-doto)] font-black text-[14px]">
                {initial}
              </span>
            </Link>
          ) : (
            <Link href="/login" className="h-10 px-5 flex items-center bg-white text-black text-[14px] font-semibold">
              sign in
            </Link>
          )}
        </div>
      </div>

      {/* Keyed by page: the whole pivot slides round to the new section,
          as a Windows Phone pivot does when swiped. */}
      <nav key={pathname} aria-label="Sections" className="metro-pivot mt-6 overflow-hidden whitespace-nowrap">
        {pageLabel && (
          <span key={pageLabel} className="metro-pivot-current inline-block mr-7 text-white font-light text-[clamp(52px,5.8vw,84px)] leading-[1.05] tracking-[-0.045em]">
            {pageLabel}
          </span>
        )}
        {ordered.map((pivot, i) => {
          const isCurrent = current >= 0 && i === 0;
          return (
            <Link
              key={pivot.href}
              href={pivot.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={`${isCurrent ? 'metro-pivot-current text-white' : 'text-[#262626] hover:text-[#4a4a4a]'} relative inline-block mr-7 font-light text-[clamp(52px,5.8vw,84px)] leading-[1.05] tracking-[-0.045em] transition-colors [-webkit-app-region:no-drag]`}
            >
              {pivot.label}
              {pivot.badge ? (
                <span className="absolute top-3 -right-3 w-2 h-2 rounded-full bg-accent" aria-label={`${pivot.badge} new`} />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </header>
  );
};

export default MetroHeader;
