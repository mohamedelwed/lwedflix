import React, { Suspense } from 'react';
import MetroTitleHead from '@/components/metro/MetroTitleHead';
import Image from 'next/image';
import { getTVDetails } from '@/lib/tmdb';
import { getImageUrl } from '@/lib/imageUrl';
import TVPlayerContainer from '@/components/TVPlayerContainer';

export default async function TVPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const show = await getTVDetails(id);

  return (
    <div className="min-h-screen pb-20">
      <MetroTitleHead
        kind="tv"
        title={show.name}
        backdropPath={show.backdrop_path}
        year={(show.first_air_date || '').split('-')[0]}
        length={`${show.number_of_seasons} ${show.number_of_seasons === 1 ? 'season' : 'seasons'}`}
        rating={show.vote_average}
        genres={show.genres}
      />
      {/* Backdrop Header */}
      <div className="title-backdrop relative h-[50vh] w-full">
        <Image 
          src={getImageUrl(show.backdrop_path)} 
          alt={show.name}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      <Suspense fallback={null}>
        <TVPlayerContainer show={show} />
      </Suspense>
    </div>
  );
}
