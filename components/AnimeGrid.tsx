import React from 'react';
import { AnimeCard } from './AnimeCard';
import { Anime } from '../types';

interface AnimeGridProps {
  title: string;
  animes: Anime[];
  onAnimeClick: (anime: Anime) => void;
}

export const AnimeGrid: React.FC<AnimeGridProps> = ({ title, animes, onAnimeClick }) => {
  if (animes.length === 0) return null;

  return (
    <section className="py-8 px-4 container mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6 pl-2 border-l-4 border-brand-accent">
        {title}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {animes.map((anime) => (
          <AnimeCard 
            key={anime.id} 
            anime={anime} 
            onClick={() => onAnimeClick(anime)} 
          />
        ))}
      </div>
    </section>
  );
};