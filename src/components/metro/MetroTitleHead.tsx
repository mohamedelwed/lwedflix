import React from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/imageUrl';

/**
 * The top of a movie or show page in the Metro design (the design board's
 * title page): the backdrop as a monochrome, dot-screened band; the title,
 * huge and lowercase, over its foot; the facts in dot-matrix type; the
 * genres as plain words. Classic's backdrop and title block are hidden in
 * Metro (globals.css, .title-backdrop / .classic-only), and the page's
 * buttons, player and everything below stay as they are.
 */
const MetroTitleHead = ({
  kind,
  title,
  backdropPath,
  year,
  length,
  rating,
  genres,
}: {
  kind: 'movie' | 'tv';
  title: string;
  backdropPath: string | null;
  year: string;
  /** "2h 19m", or "3 seasons". */
  length: string;
  rating: number;
  genres: { id: number; name: string }[];
}) => {
  const facts = [kind === 'movie' ? 'MOVIE' : 'SERIES', year, length.toUpperCase()].filter(Boolean).join(' · ');
  return (
    <div className="metro-only">
      <div className="relative h-[220px] overflow-hidden bg-[#0d0d0d]">
        {backdropPath && (
          <Image src={getImageUrl(backdropPath, 'w1280')} alt="" fill priority sizes="100vw" className="object-cover grayscale opacity-45" />
        )}
        <span className="absolute inset-0 [background-image:radial-gradient(rgba(0,0,0,0.85)_1.3px,transparent_1.6px)] [background-size:6px_6px]" aria-hidden="true" />
        <span className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" aria-hidden="true" />
      </div>
      <div className="pl-20 pr-12 -mt-16 relative z-10 pb-8">
        <p className="font-[family-name:var(--font-doto)] font-bold text-[13px] tracking-[0.2em] text-[#bdbdbd]">{facts}</p>
        <h1 className="mt-2 text-[clamp(48px,6vw,88px)] leading-[0.95] tracking-[-0.045em] font-light lowercase text-white">{title}</h1>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {rating > 0 && (
            <span className="font-[family-name:var(--font-doto)] font-black text-[34px] leading-none text-white">{rating.toFixed(1)}</span>
          )}
          <span className="text-[15px] text-[#8a8a8a]">{genres.map((g) => g.name.toLowerCase()).join(' · ')}</span>
        </div>
      </div>
    </div>
  );
};

export default MetroTitleHead;
