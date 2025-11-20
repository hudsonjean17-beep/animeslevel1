import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AnimeGrid } from './components/AnimeGrid';
import { VideoPlayer } from './components/VideoPlayer';
import { GeminiChat } from './components/GeminiChat';
import { LoginModal } from './components/LoginModal';
import { AdminPanel } from './components/AdminPanel';
import { Anime, Episode, User } from './types';
import { Play, Calendar, Clock, Tag, Lock, Loader2, Heart, Ghost } from 'lucide-react';
import { fetchAnimes } from './services/anilistService';
import { translateToPortuguese } from './services/geminiService';
import { AnimeCard } from './components/AnimeCard';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'details' | 'watch' | 'favorites' | 'categories' | 'releases' | 'admin'>('home');
  
  // Anime Lists
  const [fetchedAnimes, setFetchedAnimes] = useState<Anime[]>([]);
  const [customAnimes, setCustomAnimes] = useState<Anime[]>(() => {
      const saved = localStorage.getItem('custom_animes');
      return saved ? JSON.parse(saved) : [];
  });

  const [heroAnime, setHeroAnime] = useState<Anime | null>(null);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Auth States
  const [user, setUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Favorites System
  const [favorites, setFavorites] = useState<Anime[]>(() => {
      const saved = localStorage.getItem('favorites');
      return saved ? JSON.parse(saved) : [];
  });

  // Lista combinada (Customizados + API)
  const allAnimes = useMemo(() => {
      return [...customAnimes, ...fetchedAnimes];
  }, [customAnimes, fetchedAnimes]);

  // Persistir favoritos e custom animes
  useEffect(() => {
      localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
      localStorage.setItem('custom_animes', JSON.stringify(customAnimes));
  }, [customAnimes]);

  // --- Admin Logic ---
  const handleSaveCustomAnime = (newAnime: Anime) => {
      setCustomAnimes(prev => [newAnime, ...prev]);
  };

  const handleDeleteCustomAnime = (id: string) => {
      if (confirm('Tem certeza que deseja excluir este anime?')) {
          setCustomAnimes(prev => prev.filter(a => a.id !== id));
      }
  };

  const toggleFavorite = (anime: Anime, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      
      if (!user) {
          setIsLoginModalOpen(true);
          return;
      }

      setFavorites(prev => {
          const exists = prev.find(f => f.id === anime.id);
          if (exists) {
              return prev.filter(f => f.id !== anime.id);
          } else {
              return [...prev, anime];
          }
      });
  };

  const translateAnimeDescription = async (anime: Anime): Promise<Anime> => {
    if (anime.isCustom) return anime; // Não traduz animes customizados
    try {
      const translated = await translateToPortuguese(anime.description);
      return { ...anime, description: translated };
    } catch (e) {
      return anime;
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    const animes = await fetchAnimes();
    setFetchedAnimes(animes);
    
    const potentialHeroes = animes.filter(a => a.bannerImage && a.description.length > 50);
    const hero = potentialHeroes.length > 0 
      ? potentialHeroes[Math.floor(Math.random() * potentialHeroes.length)] 
      : animes[0];
      
    if (hero) {
      setHeroAnime(hero);
      translateAnimeDescription(hero).then(translatedHero => {
        setHeroAnime(prev => prev?.id === translatedHero.id ? translatedHero : prev);
      });
    }
    
    setIsLoading(false);
  };

  // Filtros baseados na lista COMPLETA
  const featuredAnimes = useMemo(() => allAnimes.filter(a => a.rating >= 8.0).slice(0, 10), [allAnimes]);
  const recentAnimes = useMemo(() => allAnimes.filter(a => a.status === 'Em Lançamento').slice(0, 10), [allAnimes]);
  const releasesList = useMemo(() => allAnimes.filter(a => a.releaseYear >= 2023), [allAnimes]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setCurrentView('home');
    setIsLoading(true);
    
    // Busca local nos customizados
    const localResults = customAnimes.filter(a => a.title.toLowerCase().includes(query.toLowerCase()));

    // Busca real na API
    const results = await fetchAnimes(query);
    
    setFetchedAnimes(results);
    // Não setamos customAnimes aqui, apenas filtramos visualmente se necessário, 
    // mas a estratégia de `allAnimes` cuida disso
    
    setIsLoading(false);
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    setSearchQuery('');
    setCurrentView('home');
    setSelectedAnime(null);
    setCurrentEpisode(null);
    if (searchQuery) {
      loadInitialData();
    }
  };

  const openDetails = (anime: Anime) => {
    setSelectedAnime(anime);
    setCurrentView('details');
    window.scrollTo(0, 0);

    translateAnimeDescription(anime).then(translated => {
       setSelectedAnime(prev => prev?.id === translated.id ? translated : prev);
    });
  };

  const playEpisode = (anime: Anime, episode: Episode) => {
    if (!user) {
      setIsLoginModalOpen(true);
      return;
    }
    setSelectedAnime(anime);
    setCurrentEpisode(episode);
    setCurrentView('watch');

    translateAnimeDescription(anime).then(translated => {
       setSelectedAnime(prev => prev?.id === translated.id ? translated : prev);
    });
  };

  const playFeatured = () => {
    if (heroAnime && heroAnime.episodes.length > 0) {
      playEpisode(heroAnime, heroAnime.episodes[0]);
    }
  };

  const handleLogin = (email: string, pass: string): boolean => {
    if (email === 'hudsonjean17@gmail.com' && pass === '886424') {
      setUser({
        name: 'Hudson Admin',
        email: email,
        role: 'admin',
      });
      setIsLoginModalOpen(false);
      return true;
    }

    if (email.length > 0 && pass.length > 0) {
       setUser({
        name: email.split('@')[0],
        email: email,
        role: 'user',
      });
      setIsLoginModalOpen(false);
      return true;
    }

    return false;
  };

  const handleLogout = () => {
    setUser(null);
    goHome();
  };

  // Renderer Helpers
  const CustomAnimeGrid = ({ title, list }: { title: string, list: Anime[] }) => {
      if (list.length === 0) return null;
      return (
        <section className="py-8 px-4 container mx-auto">
          <h2 className="text-2xl font-bold text-white mb-6 pl-2 border-l-4 border-brand-accent">
            {title}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {list.map((anime) => (
              <AnimeCard 
                key={anime.id} 
                anime={anime} 
                onClick={() => openDetails(anime)} 
                isFavorite={favorites.some(f => f.id === anime.id)}
                onToggleFavorite={(e: React.MouseEvent) => toggleFavorite(anime, e)}
              />
            ))}
          </div>
        </section>
      );
  };

  const renderHome = () => {
    if (isLoading) {
      return (
        <div className="h-screen flex flex-col items-center justify-center text-brand-accent">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="text-white animate-pulse">Carregando animes...</p>
        </div>
      );
    }

    return (
      <>
        {!searchQuery && heroAnime && (
          <Hero 
            anime={heroAnime} 
            onPlay={playFeatured}
            onMoreInfo={() => openDetails(heroAnime)}
            isFavorite={favorites.some(f => f.id === heroAnime.id)}
            onToggleFavorite={() => toggleFavorite(heroAnime)}
          />
        )}
        
        <div className={`${!searchQuery && heroAnime ? '-mt-20 relative z-20' : 'pt-24'}`}>
           {searchQuery ? (
               <CustomAnimeGrid title={`Resultados para "${searchQuery}"`} list={allAnimes} />
           ) : (
               <>
                 {/* Mostra uploads recentes primeiro se houver */}
                 <CustomAnimeGrid title="Meus Uploads (Admin)" list={customAnimes} />
                 <CustomAnimeGrid title="Populares no Momento" list={allAnimes.slice(0, 12)} />
                 <CustomAnimeGrid title="Melhor Avaliados" list={featuredAnimes} />
                 <CustomAnimeGrid title="Em Lançamento" list={recentAnimes} />
               </>
           )}
        </div>
      </>
    );
  };

  const renderDetails = () => {
    if (!selectedAnime) return null;
    const isFav = favorites.some(f => f.id === selectedAnime.id);

    return (
      <div className="pt-24 min-h-screen pb-12">
        {/* Backdrop */}
        <div className="fixed inset-0 -z-10">
          <img src={selectedAnime.bannerImage} className="w-full h-full object-cover opacity-20 blur-sm" alt="" />
          <div className="absolute inset-0 bg-brand-900/80" />
        </div>

        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8 animate-fade-in-up">
            {/* Sidebar */}
            <div className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0">
              <img src={selectedAnime.coverImage} className="w-full rounded-xl shadow-2xl shadow-brand-accent/20 mb-6" />
              <div className="space-y-3">
                <button onClick={() => playEpisode(selectedAnime, selectedAnime.episodes[0])} className="w-full bg-brand-accent hover:bg-violet-600 text-white py-4 rounded-lg font-bold flex items-center justify-center space-x-2 transition-transform hover:scale-105">
                    {user ? <Play className="fill-current w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    <span>{user ? 'Assistir Episódio 1' : 'Faça Login para Assistir'}</span>
                </button>
                <button onClick={() => toggleFavorite(selectedAnime)} className={`w-full py-3 rounded-lg font-bold flex items-center justify-center space-x-2 transition-colors border ${isFav ? 'bg-red-500/10 border-red-500 text-red-400 hover:bg-red-500/20' : 'bg-brand-800 border-brand-700 text-gray-300 hover:bg-brand-700 hover:text-white'}`}>
                    <Heart className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`} />
                    <span>{isFav ? 'Remover da Lista' : 'Adicionar à Lista'}</span>
                </button>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-gray-200">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{selectedAnime.title} {selectedAnime.isCustom && <span className="text-xs align-top bg-brand-accent text-white px-1 rounded">CUSTOM</span>}</h1>
              <div className="flex flex-wrap gap-4 mb-6 text-sm">
                <div className="flex items-center space-x-1 text-green-400"><Tag className="w-4 h-4" /><span className="font-bold">{selectedAnime.rating} Nota</span></div>
                <div className="flex items-center space-x-1"><Calendar className="w-4 h-4 text-gray-400" /><span>{selectedAnime.releaseYear}</span></div>
                 <div className="flex items-center space-x-1"><Tag className="w-4 h-4 text-gray-400" /><span>{selectedAnime.genres.join(', ')}</span></div>
              </div>
              <p className="text-lg text-gray-300 leading-relaxed mb-8 border-l-4 border-brand-accent pl-4">{selectedAnime.description}</p>

              <h3 className="text-2xl font-bold text-white mb-6">Episódios ({selectedAnime.episodes.length})</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {selectedAnime.episodes.map(ep => (
                  <div key={ep.id} onClick={() => playEpisode(selectedAnime, ep)} className="flex items-center space-x-4 bg-brand-800/50 hover:bg-brand-800 p-3 rounded-lg cursor-pointer transition-colors group border border-brand-700 hover:border-brand-accent/50">
                    <div className="relative w-32 h-20 flex-shrink-0 overflow-hidden rounded">
                      <img src={ep.thumbnail} alt={ep.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        {user ? <Play className="w-8 h-8 text-white fill-current" /> : <Lock className="w-6 h-6 text-gray-300" />}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-brand-accent transition-colors">Episódio {ep.number}</h4>
                      <p className="text-sm text-gray-400 mb-1">{ep.title}</p>
                      <div className="flex items-center text-xs text-gray-500 space-x-1"><Clock className="w-3 h-3" /><span>{ep.duration}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-brand-900 font-sans text-gray-100 selection:bg-brand-accent selection:text-white">
      {currentView !== 'watch' && (
        <Header 
          onSearch={handleSearch} 
          goHome={goHome} 
          onViewFavorites={() => setCurrentView('favorites')}
          onViewReleases={() => setCurrentView('releases')}
          onViewCategories={() => setCurrentView('categories')}
          onViewAdmin={() => setCurrentView('admin')}
          user={user}
          onOpenLogin={() => setIsLoginModalOpen(true)}
          onLogout={handleLogout}
        />
      )}
      
      <main>
        {currentView === 'home' && renderHome()}
        {currentView === 'details' && renderDetails()}
        {currentView === 'favorites' && <div className="pt-24 pb-12 min-h-screen"><CustomAnimeGrid title="Minha Lista de Favoritos" list={favorites} /></div>}
        {currentView === 'releases' && <div className="pt-24 pb-12 min-h-screen"><CustomAnimeGrid title="Últimos Lançamentos (2023+)" list={releasesList} /><CustomAnimeGrid title="Em Exibição Agora" list={recentAnimes} /></div>}
        {currentView === 'categories' && (
            <div className="pt-24 pb-12 min-h-screen container mx-auto px-4">
                <h2 className="text-3xl font-bold text-white mb-8 border-l-4 border-brand-accent pl-4">Navegar por Categorias</h2>
                {Array.from(new Set(allAnimes.flatMap(a => a.genres))).map((g) => {
                    const genre = g as string;
                    const animesInGenre = allAnimes.filter(a => a.genres.includes(genre)).slice(0, 5);
                    if (animesInGenre.length === 0) return null;
                    return <CustomAnimeGrid key={genre} title={genre} list={animesInGenre} />;
                })}
            </div>
        )}
        
        {currentView === 'admin' && user?.role === 'admin' && (
            <AdminPanel 
                onSaveAnime={handleSaveCustomAnime} 
                onDeleteAnime={handleDeleteCustomAnime}
                customAnimes={customAnimes}
            />
        )}
        
        {currentView === 'watch' && selectedAnime && currentEpisode && (
          <VideoPlayer 
            anime={selectedAnime} 
            episode={currentEpisode} 
            onClose={() => setCurrentView('details')} 
            user={user}
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onNextEpisode={() => {
                const currentIndex = selectedAnime.episodes.findIndex(e => e.id === currentEpisode.id);
                if (currentIndex < selectedAnime.episodes.length - 1) {
                    setCurrentEpisode(selectedAnime.episodes[currentIndex + 1]);
                } else {
                    alert("Fim da temporada!");
                }
            }}
          />
        )}
      </main>

      {currentView !== 'watch' && <GeminiChat />}
      
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLogin={handleLogin}
      />

      {currentView !== 'watch' && (
        <footer className="bg-brand-900 border-t border-brand-800 py-12 text-center text-gray-500 text-sm">
          <div className="container mx-auto px-4">
            <p className="mb-2">&copy; 2024 Level 1 Animes.</p>
            <p>Dados fornecidos por AniList API • Desenvolvido por Hudson</p>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;