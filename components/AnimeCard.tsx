import React from 'react';
import { PlayCircle, Clock, Heart } from 'lucide-react';
import { Anime } from '../types';

interface AnimeCardProps {
  anime: Anime;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent) => void;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({ anime, onClick, isFavorite = false, onToggleFavorite }) => {
  // Pega apenas os 3 primeiros episódios para exibir no card
  const previewEpisodes = anime.episodes.slice(0, 3);

  return (
    <div 
      className="group relative w-full rounded-xl overflow-hidden cursor-pointer transition-all duration-500 hover:z-20 hover:scale-105 hover:shadow-2xl hover:shadow-brand-accent/30 bg-brand-800 flex flex-col border border-transparent hover:border-brand-700"
      onClick={onClick}
    >
      {/* Image Container */}
      <div className="aspect-[2/3] relative overflow-hidden flex-shrink-0 bg-brand-900">
        <img 
          src={anime.coverImage} 
          alt={anime.title} 
          loading="lazy"
          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:blur-[2px] group-hover:brightness-75"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[1px] z-10">
          <PlayCircle className="w-14 h-14 text-brand-accent fill-white/10 transform scale-50 group-hover:scale-100 transition-all duration-300 ease-out drop-shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
        </div>
        
        {/* Favorite Button Overlay */}
        {onToggleFavorite && (
             <button 
             onClick={onToggleFavorite}
             className="absolute top-2 left-2 z-30 p-1.5 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white transition-all opacity-0 group-hover:opacity-100 transform translate-y-[-10px] group-hover:translate-y-0"
             title={isFavorite ? "Remover dos Favoritos" : "Favoritar"}
           >
             <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-white'}`} />
           </button>
        )}
        
        {/* Rating Badge */}
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-brand-highlight text-xs font-bold px-2 py-1 rounded-md border border-brand-highlight/20 z-20 shadow-lg">
          {anime.rating}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-grow relative z-20 bg-brand-800">
        <h3 className="text-white font-bold truncate transition-colors duration-300 group-hover:text-brand-highlight text-sm md:text-base mb-2">
          {anime.title}
        </h3>
        
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-500 font-medium group-hover:text-gray-300 transition-colors">
            {anime.releaseYear}
          </span>

          {/* Stylized Genre Tag */}
          <span className="px-2 py-0.5 rounded-md bg-brand-accent/10 border border-brand-accent/20 text-brand-highlight text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm group-hover:bg-brand-accent group-hover:text-white group-hover:border-brand-accent transition-all duration-300 shadow-sm">
            {anime.genres[0]}
          </span>
        </div>

        {/* Episode Preview List */}
        {previewEpisodes.length > 0 && (
          <div className="mt-auto border-t border-brand-700/50 pt-2 space-y-1.5">
            {previewEpisodes.map((ep) => (
              <div key={ep.id} className="flex items-center justify-between text-[11px] text-gray-400 group-hover:text-gray-300 transition-colors">
                <div className="flex items-center space-x-1.5">
                   <div className="w-1 h-1 rounded-full bg-brand-accent group-hover:shadow-[0_0_5px_#8b5cf6] transition-all"></div>
                   <span>Ep {ep.number}</span>
                </div>
                <div className="flex items-center space-x-1 opacity-70">
                   <Clock className="w-3 h-3" />
                   <span>{ep.duration}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};