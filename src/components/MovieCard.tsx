'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { getImageUrl } from '@/lib/imageUrl';
import WatchlistButton from './WatchlistButton';

interface MovieCardProps {
  id: number;
  title: string;
  posterPath: string;
  rating: number;
  date: string;
  type: 'movie' | 'tv';
  /** The synopsis, for the back of the Metro design's live tile. */
  overview?: string;
}

/**
 * A title's poster card. In the Metro design it's a live tile (globals.css,
 * .live-*): every so often — each card on its own beat — it flips over to
 * show the title, year, rating and synopsis, then back; hovering or focusing
 * it turns it over too. Classic never shows the back.
 */
const MovieCard = ({ id, title, posterPath, rating, date, type, overview }: MovieCardProps) => {
  const year = date ? date.slice(0, 4) : '';
  // Spread the flips out so a row of tiles doesn't turn in step.
  const beat = { '--live-delay': `-${((id * 7919) % 14) + 0.5}s` } as React.CSSProperties;
  return (
    <div className="group relative">
      <Link href={`/${type}/${id}`} className="block">
        <div className="live-tile relative aspect-[2/3] overflow-hidden rounded-2xl bg-card card-hover" style={beat}>
          <div className="live-flipper absolute inset-0">
            <div className="live-front absolute inset-0">
              <Image
                src={getImageUrl(posterPath, 'w500')}
                alt={title}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              {/* Permanent bottom overlay for readability */}
              <div className="live-shade absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Hover highlight overlay */}
              <div className="live-shade absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg flex items-center space-x-1 border border-white/10 z-10">
                <Star className="text-yellow-500 fill-yellow-500" size={14} />
                <span className="text-xs font-bold">{rating.toFixed(1)}</span>
              </div>

              <div className="live-caption absolute bottom-4 left-4 right-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-xs font-medium text-accent uppercase tracking-wider mb-1">{date}</p>
                <h3 className="font-bold text-sm line-clamp-1 text-white">{title}</h3>
              </div>
            </div>

            {/* The live tile's back (Metro only). */}
            <div className="live-back absolute inset-0 flex-col gap-2 p-3.5 bg-[#111] text-white" aria-hidden="true">
              <span className="flex items-center justify-between font-[family-name:var(--font-doto)] font-bold text-[11px] tracking-[0.16em] text-[#bdbdbd]">
                <span>{type === 'movie' ? 'MOVIE' : 'SERIES'}{year ? ` · ${year}` : ''}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              </span>
              {/* Takes the room left between the facts and the rating; the
                  synopsis is cut at a line edge, never under the rating. */}
              <span className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <span className="block shrink-0 text-[17px] font-light leading-[1.1] tracking-[-0.02em] lowercase line-clamp-3">{title}</span>
                {overview ? (
                  <span className="live-overview mt-2 block min-h-0 text-[11.5px] leading-[1.4] text-[#a3a3a3] overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:6]">{overview}</span>
                ) : null}
              </span>
              {rating > 0 ? (
                <span className="shrink-0 font-[family-name:var(--font-doto)] font-black text-[26px] leading-none">{rating.toFixed(1)}</span>
              ) : (
                <span />
              )}
            </div>
          </div>
        </div>
        <div className="mt-3">
          <h3 className="text-sm font-medium text-white/90 group-hover:text-white transition-colors truncate">{title}</h3>
          <div className="flex items-center space-x-2 mt-0.5">
            <span className="text-xs text-muted">{type === 'movie' ? 'Movie' : 'TV Series'}</span>
            <span className="text-white/20">•</span>
            <div className="flex items-center space-x-1 text-accent">
              <Star size={10} className="fill-accent" />
              <span className="text-xs font-bold">{rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Absolute Watchlist Button Overlay */}
      <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
        <WatchlistButton id={id} type={type} title={title} posterPath={posterPath} variant="icon" />
      </div>
    </div>
  );
};

export default MovieCard;
