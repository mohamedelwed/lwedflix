'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';
import ContentRow from '@/components/ContentRow';
import ContinueWatching from '@/components/ContinueWatching';
import { useAuth } from '@/components/AuthProvider';
import { useFriendsWatching } from '@/components/WatchingNow';
import { useNavBadges } from '@/hooks/useNavBadges';
import { useDownloads } from '@/lib/downloads';
import { getImageUrl } from '@/lib/imageUrl';

export interface FeaturedItem {
  id: number;
  title?: string;
  name?: string;
  backdrop_path: string;
  overview: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type: 'movie' | 'tv';
}

interface Row {
  title: string;
  items: React.ComponentProps<typeof ContentRow>['items'];
  type: React.ComponentProps<typeof ContentRow>['type'];
}

/** How long the featured live tile shows each title before flipping. */
const FLIP_MS = 7000;

/**
 * The home page in the Metro design (the design board's desktop home):
 * a live-tile grid — the featured title, flipping to the next every few
 * seconds, and tiles for parties, messages, the Movie Map and downloads with
 * live counts — beside Continue watching and Trending, then the other rows.
 * Same data as the Classic home (app/page.tsx renders both; the stylesheet
 * shows one).
 */
const MetroHome = ({ featured, trending, rows }: { featured: FeaturedItem[]; trending: Row; rows: Row[] }) => {
  return (
    <div className="pl-20 pr-12 pb-20 pt-8 space-y-14">
      <div className="flex flex-col xl:flex-row gap-10 xl:gap-14">
        <TileGrid featured={featured} />
        <div className="flex-1 min-w-0 space-y-10">
          <ContinueWatching />
          <ContentRow title={trending.title} items={trending.items} type={trending.type} />
        </div>
      </div>
      {rows.map((row) => (
        <ContentRow key={row.title} title={row.title} items={row.items} type={row.type} />
      ))}
    </div>
  );
};

const TileGrid = ({ featured }: { featured: FeaturedItem[] }) => {
  const { user } = useAuth();
  const { unreadDms } = useNavBadges(user);
  const { watching } = useFriendsWatching();
  const { available: canDownload, downloads } = useDownloads();
  const live = user ? watching.length : 0;

  return (
    <section aria-label="Tiles" className="grid grid-cols-4 auto-rows-[150px] gap-2 w-full max-w-[640px] shrink-0">
      <FeaturedTile items={featured} />
      <Link href="/watch" className="metro-tile bg-white text-black p-3.5 flex flex-col justify-between">
        <span className="flex items-start justify-between">
          <span className="font-[family-name:var(--font-doto)] font-black text-[32px] leading-none">{live || '+'}</span>
          {live > 0 && <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />}
        </span>
        <span className="text-[15px] font-semibold leading-tight">
          party
          <span className="block text-[12px] font-normal text-[#555]">{live ? 'friends watching now' : 'start or join one'}</span>
        </span>
      </Link>
      <Link href="/messages" className="metro-tile bg-[#1a1a1a] p-3.5 flex flex-col justify-between">
        <span className="font-[family-name:var(--font-doto)] font-black text-[32px] leading-none">{unreadDms || 0}</span>
        <span className="text-[15px] font-semibold leading-tight">
          messages
          <span className="block text-[12px] font-normal text-[#8a8a8a]">{unreadDms ? 'unread' : 'all caught up'}</span>
        </span>
      </Link>
      <Link
        href="/map"
        className="metro-tile p-3.5 flex flex-col justify-end border border-[#1f1f1f] bg-[#0d0d0d] [background-image:radial-gradient(#262626_1.2px,transparent_1.4px)] [background-size:10px_10px]"
      >
        <span className="text-[15px] font-semibold leading-tight">
          movie map
          <span className="block text-[12px] font-normal text-[#8a8a8a]">35,000 films</span>
        </span>
      </Link>
      {canDownload ? (
        <Link href="/downloads" className="metro-tile bg-[#111] p-3.5 flex flex-col justify-between">
          <span className="font-[family-name:var(--font-doto)] font-black text-[32px] leading-none">{downloads.length}</span>
          <span className="text-[15px] font-semibold leading-tight">
            downloads
            <span className="block text-[12px] font-normal text-[#8a8a8a]">ready offline</span>
          </span>
        </Link>
      ) : (
        <Link href="/watchlist" className="metro-tile bg-[#111] p-3.5 flex flex-col justify-end">
          <span className="text-[15px] font-semibold leading-tight">watchlist</span>
        </Link>
      )}
    </section>
  );
};

/** The 4×2 live tile: one featured title at a time, flipping to the next. */
const FeaturedTile = ({ items }: { items: FeaturedItem[] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), FLIP_MS);
    return () => clearInterval(timer);
  }, [items.length]);

  const item = items[index];
  if (!item) return <div className="metro-tile col-span-4 row-span-2 bg-[#111]" />;
  const title = item.title ?? item.name ?? '';
  const year = (item.release_date ?? item.first_air_date ?? '').slice(0, 4);
  const href = `/${item.media_type}/${item.id}`;

  return (
    <div className="metro-tile col-span-4 row-span-2 relative overflow-hidden bg-[#111]">
      {/* Keyed: each title flips in like a live tile. */}
      <div key={item.id} className="metro-live-flip absolute inset-0 flex flex-col justify-between p-5">
        {item.backdrop_path && (
          <Image src={getImageUrl(item.backdrop_path, 'w1280')} alt="" fill sizes="640px" className="object-cover -z-10 opacity-60" priority={index === 0} />
        )}
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <span className="flex items-center gap-3 font-[family-name:var(--font-doto)] font-bold text-[13px] tracking-[0.18em] text-[#d0d0d0]">
          FEATURED
          <span className="flex gap-1" aria-hidden="true">
            {items.map((it, i) => (
              <span key={it.id} className={`w-1.5 h-1.5 rounded-full ${i === index ? 'bg-accent' : 'bg-white/25'}`} />
            ))}
          </span>
        </span>
        <span>
          <span className="block font-light text-[48px] leading-none tracking-[-0.04em] lowercase text-white line-clamp-2">{title}</span>
          <span className="mt-2 flex items-baseline gap-4 text-[13px] text-[#bdbdbd]">
            {item.vote_average > 0 && (
              <span className="font-[family-name:var(--font-doto)] font-black text-[22px] text-white">{item.vote_average.toFixed(1)}</span>
            )}
            {year} · {item.media_type === 'tv' ? 'series' : 'movie'}
          </span>
          <span className="mt-4 flex gap-2">
            <Link href={href} className="h-11 px-5 bg-white text-black flex items-center gap-2 font-semibold text-[15px]">
              <Play size={14} fill="currentColor" />
              watch now
            </Link>
            <Link href={href} className="h-11 px-5 bg-[#262626] text-white flex items-center font-semibold text-[15px] hover:bg-[#333]">
              more info
            </Link>
          </span>
        </span>
      </div>
    </div>
  );
};

export default MetroHome;
