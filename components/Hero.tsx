import React from 'react';
import { Play, Info, Check, Plus } from 'lucide-react';
import { Anime } from '../types';

interface HeroProps {
  anime: Anime;
  onPlay: () => void;
  onMoreInfo: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const Hero: React.FC<HeroProps> = ({ anime, onPlay, onMoreInfo, isFavorite, onToggleFavorite }) => {
  return (
    <div className="relative w-full h-[85vh] md:h-[70vh] flex items-end">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={anime.bannerImage}
          alt={anime.title}
          className="w-full h-full object-cover"
        />
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 pb-20 md:pb-12 w-full">
        <div className="max-w-2xl animate-fade-in-up">
          <div className="flex items-center space-x-3 mb-4 text-brand-highlight font-semibold tracking-wide uppercase text-xs md:text-sm">
             <span className="px-2 py-1 bg-brand-accent/20 border border-brand-accent/50 rounded">Destaque</span>
             <span>{anime.genres.join(' • ')}</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 leading-tight drop-shadow-xl">
            {anime.title}
          </h1>
          
          <div className="flex items-center space-x-4 mb-6 text-gray-300 text-sm">
             <span className="text-green-400 font-bold">{anime.rating} de Aprovação</span>
             <span>{anime.releaseYear}</span>
             <span className="border border-gray-600 px-1 text-xs rounded">{anime.episodes.length} Eps</span>
             <span>{anime.status}</span>
          </div>

          <p className="text-gray-300 text-sm md:text-lg mb-8 line-clamp-3 md:line-clamp-none drop-shadow-md">
            {anime.description}
          </p>

          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <button 
              onClick={onPlay}
              className="flex items-center justify-center space-x-2 bg-brand-accent hover:bg-violet-600 text-white px-8 py-3.5 rounded-lg font-bold transition-all transform hover:scale-105 shadow-lg shadow-brand-accent/30"
            >
              <Play className="fill-current w-5 h-5" />
              <span>Assistir Agora</span>
            </button>
            
            <div className="flex space-x-3">
                <button 
                onClick={onMoreInfo}
                className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-gray-600/50 hover:bg-gray-600/80 backdrop-blur-sm text-white px-6 py-3.5 rounded-lg font-semibold transition-all border border-gray-500/50"
                >
                <Info className="w-5 h-5" />
                <span>Detalhes</span>
                </button>

                <button 
                onClick={onToggleFavorite}
                className={`flex items-center justify-center px-4 py-3.5 rounded-lg transition-all border backdrop-blur-sm ${
                    isFavorite 
                    ? 'bg-green-500/20 border-green-500/50 text-green-400 hover:bg-green-500/30' 
                    : 'bg-gray-600/50 border-gray-500/50 text-white hover:bg-gray-600/80'
                }`}
                title={isFavorite ? "Remover da Lista" : "Adicionar à Lista"}
                >
                {isFavorite ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};