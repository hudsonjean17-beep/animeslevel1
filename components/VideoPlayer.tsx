import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, SkipForward, Loader2, AlertTriangle, Server, Tv, Globe, Zap, Link as LinkIcon } from 'lucide-react';
import { Episode, Anime, User } from '../types';
import { getAnimeStream, getAnimeBTStream } from '../services/streamingService';
import { CommentsSection } from './CommentsSection';
import Hls from 'hls.js';

interface VideoPlayerProps {
  anime: Anime;
  episode: Episode;
  onClose: () => void;
  onNextEpisode: () => void;
  user: User | null;
  onOpenLogin: () => void;
}

type ServerType = 'native' | 'vidlink' | 'vidsrc' | 'animebt' | 'custom';

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ anime, episode, onClose, onNextEpisode, user, onOpenLogin }) => {
  // Se o episódio tiver videoUrl (Upload manual), o padrão é 'custom'
  const [activeServer, setActiveServer] = useState<ServerType>(episode.videoUrl ? 'custom' : 'native');
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Quando muda de episódio, verificar se é custom
  useEffect(() => {
      if (episode.videoUrl) {
          setActiveServer('custom');
      } else {
          setActiveServer('native');
      }
  }, [episode]);

  // Gerenciamento de carregamento de streams
  useEffect(() => {
    let isMounted = true;

    const loadStream = async () => {
      // Limpa estados anteriores
      if (activeServer === 'native' || activeServer === 'animebt' || activeServer === 'custom') {
        setIsLoading(true);
        setStreamUrl(null);
        
        if (hlsRef.current) {
          hlsRef.current.destroy();
          hlsRef.current = null;
        }
      } else {
        setIsLoading(false); 
        return;
      }

      try {
        let url: string | null = null;

        if (activeServer === 'custom') {
            // Usa o link direto fornecido pelo Admin
            url = episode.videoUrl || null;
            if (!url && isMounted) {
                // Se por algum motivo não tiver, volta pro nativo
                setActiveServer('native');
                return;
            }
        } else if (activeServer === 'native') {
           url = await getAnimeStream(anime.title, episode.number);
           if (!url && isMounted) {
             console.log("API Nativa falhou, mudando para VidLink...");
             setActiveServer('vidlink');
             return;
           }
        } else if (activeServer === 'animebt') {
           url = await getAnimeBTStream(anime.title, episode.number);
           if (!url && isMounted) {
             alert("Servidor BT indisponível. Tentando VidLink.");
             setActiveServer('vidlink');
             return;
           }
        }
        
        if (isMounted && url) {
          setStreamUrl(url);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
             console.log("Erro ao carregar stream, tentando fallback...");
             setActiveServer('vidlink');
        }
      }
    };

    loadStream();

    return () => {
      isMounted = false;
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [anime, episode, activeServer]);

  // Configuração do Player HLS/Nativo
  useEffect(() => {
    if ((activeServer !== 'native' && activeServer !== 'custom') || !streamUrl || !videoRef.current) return;

    const video = videoRef.current;
    const isHls = streamUrl.includes('.m3u8');

    if (isHls && Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => console.log("Autoplay bloqueado"));
      });
      hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
             console.error("HLS Error");
          }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl') || !isHls) {
      video.src = streamUrl;
      video.play().catch(() => console.log("Autoplay bloqueado"));
    }
  }, [streamUrl, activeServer]);

  // Renderização dos diferentes Players
  const renderPlayerContent = () => {
    // Player Nativo ou Custom (MP4/M3U8)
    if (activeServer === 'native' || activeServer === 'custom') {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center text-brand-accent space-y-4">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <p className="text-white font-medium animate-pulse">
                        {activeServer === 'custom' ? 'Carregando Vídeo Custom...' : 'Carregando Player Nativo...'}
                    </p>
                </div>
            );
        }
        
        // Se for embed/iframe direto no campo videoUrl (Youtube, etc)
        if (activeServer === 'custom' && streamUrl && !streamUrl.endsWith('.mp4') && !streamUrl.endsWith('.m3u8') && (streamUrl.includes('embed') || streamUrl.includes('iframe') || !streamUrl.includes('.'))) {
             return (
                <iframe
                    src={streamUrl} 
                    className="w-full h-full border-0"
                    allowFullScreen
                    title="Custom Player"
                />
            );
        }

        if (streamUrl) {
            return (
                <video 
                    ref={videoRef}
                    controls 
                    className="w-full h-full object-contain focus:outline-none"
                >
                    Seu navegador não suporta a tag de vídeo.
                </video>
            );
        }
        return null; 
    }

    // Server BT
    if (activeServer === 'animebt') {
        if (isLoading) return <Loader2 className="w-12 h-12 animate-spin text-brand-accent" />;
        if (streamUrl) return <iframe src={streamUrl} className="w-full h-full border-0" allowFullScreen />;
    }

    // VidLink
    if (activeServer === 'vidlink') {
        return <iframe src={`https://vidlink.pro/anime/${anime.id}/${episode.number}`} className="w-full h-full border-0" allowFullScreen />;
    }

    // VidSrc
    if (activeServer === 'vidsrc') {
        return <iframe src={`https://vidsrc.cc/v2/embed/anime/${anime.id}/${episode.number}`} className="w-full h-full border-0" allowFullScreen />;
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black overflow-y-auto">
      {/* Player Container */}
      <div className="w-full h-[60vh] md:h-[80vh] relative bg-black flex flex-col">
        {/* Header */}
        <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/90 to-transparent z-20 flex items-center justify-between pointer-events-none">
            <button onClick={onClose} className="pointer-events-auto flex items-center space-x-2 text-white hover:text-brand-accent transition-colors bg-black/50 px-4 py-2 rounded-full backdrop-blur-md">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold text-sm">Voltar</span>
            </button>
            
            {/* Server Selector */}
            <div className="pointer-events-auto flex bg-black/60 backdrop-blur-md rounded-lg p-1 space-x-1 overflow-x-auto">
                {episode.videoUrl && (
                     <button 
                        onClick={() => setActiveServer('custom')}
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${activeServer === 'custom' ? 'bg-brand-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        <LinkIcon className="w-3 h-3" />
                        <span>Upload</span>
                    </button>
                )}
                {!episode.videoUrl && (
                    <button 
                        onClick={() => setActiveServer('native')}
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${activeServer === 'native' ? 'bg-brand-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        <Tv className="w-3 h-3" />
                        <span className="hidden md:inline">Nativo</span>
                    </button>
                )}
                <button 
                    onClick={() => setActiveServer('animebt')}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${activeServer === 'animebt' ? 'bg-brand-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Zap className="w-3 h-3" />
                    <span>Server BT</span>
                </button>
                <button 
                    onClick={() => setActiveServer('vidlink')}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${activeServer === 'vidlink' ? 'bg-brand-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Globe className="w-3 h-3" />
                    <span>VidLink</span>
                </button>
                <button 
                    onClick={() => setActiveServer('vidsrc')}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${activeServer === 'vidsrc' ? 'bg-brand-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    <Server className="w-3 h-3" />
                    <span>VidSrc</span>
                </button>
            </div>
        </div>

        {/* Main Player Area */}
        <div className="flex-1 relative flex items-center justify-center bg-black">
            {renderPlayerContent()}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 opacity-0 hover:opacity-100 transition-opacity duration-300 flex justify-between items-end pointer-events-none">
            <div className="text-white text-xs md:text-sm pointer-events-auto bg-black/40 px-3 py-1 rounded backdrop-blur-md">
                <p className="font-bold">{anime.title}</p>
                <p className="text-gray-300">Episódio {episode.number} {episode.videoUrl ? '(Custom)' : ''}</p>
            </div>

            <div className="pointer-events-auto">
                <button 
                    className="flex items-center space-x-2 bg-brand-accent hover:bg-violet-600 text-white px-6 py-3 rounded-lg shadow-lg transition-all transform hover:scale-105 font-bold" 
                    onClick={onNextEpisode}
                >
                    <span>Próximo Ep</span>
                    <SkipForward className="w-5 h-5" />
                </button>
            </div>
        </div>
      </div>

      {/* Comments */}
      <div className="bg-brand-900 w-full min-h-[50vh] px-4 pb-12">
          <CommentsSection 
            animeId={anime.id} 
            episodeNumber={episode.number} 
            user={user} 
            onOpenLogin={onOpenLogin} 
          />
      </div>
    </div>
  );
};