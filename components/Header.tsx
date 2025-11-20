import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Menu, X, Tv, LogIn, ShieldCheck, LogOut, Heart, Calendar, List, Settings } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  onSearch: (query: string) => void;
  goHome: () => void;
  onViewFavorites: () => void;
  onViewReleases: () => void;
  onViewCategories: () => void;
  onViewAdmin?: () => void;
  user: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
    onSearch, 
    goHome, 
    onViewFavorites,
    onViewReleases,
    onViewCategories,
    onViewAdmin,
    user, 
    onOpenLogin, 
    onLogout 
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const mobileInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus no input mobile quando abrir
  useEffect(() => {
    if (isMobileSearchOpen && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [isMobileSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
        onSearch(searchTerm);
        setIsMobileSearchOpen(false); // Fecha busca mobile se estiver aberta
        setIsMenuOpen(false); // Fecha menu se estiver aberto
        mobileInputRef.current?.blur();
    }
  };

  const clearSearch = () => {
      setSearchTerm('');
      onSearch(''); 
  };

  return (
    <header className="fixed w-full z-50 bg-brand-900/95 backdrop-blur-md border-b border-brand-800 shadow-lg transition-all duration-300">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2 cursor-pointer group select-none" onClick={goHome}>
            <div className="w-10 h-10 bg-brand-accent rounded-lg flex items-center justify-center transform group-hover:rotate-12 transition-transform shadow-lg shadow-brand-accent/20">
                <Tv className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">
                Level<span className="text-brand-accent">1</span>
            </span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-4 text-gray-300 text-sm font-medium">
                <button onClick={goHome} className="hover:text-brand-accent transition-colors hover:bg-white/5 px-3 py-2 rounded-lg flex items-center gap-2">
                    Início
                </button>
                <button onClick={onViewReleases} className="hover:text-brand-accent transition-colors hover:bg-white/5 px-3 py-2 rounded-lg flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Lançamentos
                </button>
                <button onClick={onViewCategories} className="hover:text-brand-accent transition-colors hover:bg-white/5 px-3 py-2 rounded-lg flex items-center gap-2">
                    <List className="w-4 h-4" />
                    Categorias
                </button>
                {user && (
                    <button onClick={onViewFavorites} className="hover:text-red-400 transition-colors hover:bg-white/5 px-3 py-2 rounded-lg flex items-center gap-2">
                        <Heart className="w-4 h-4" />
                        Minha Lista
                    </button>
                )}
            </nav>

            {/* Desktop Search and Actions */}
            <div className="hidden md:flex items-center space-x-6">
            <form onSubmit={handleSearchSubmit} className="relative group">
                <input
                type="text"
                placeholder="Buscar anime..."
                className="bg-brand-800 text-gray-200 text-sm rounded-full pl-10 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-accent border border-brand-700 focus:border-brand-accent w-64 transition-all shadow-inner"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3.5 top-2.5 text-gray-400 w-4 h-4 group-focus-within:text-brand-accent transition-colors" />
                {searchTerm && (
                    <button 
                        type="button"
                        onClick={clearSearch}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </form>

            {user ? (
                <div className="flex items-center space-x-4">
                <div className="relative cursor-pointer group">
                    <Bell className="w-6 h-6 text-gray-300 hover:text-brand-highlight transition-colors" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-brand-900"></span>
                </div>
                
                {/* User Profile Dropdown Trigger */}
                <div className="relative">
                    <button 
                        onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                        className="flex items-center space-x-2 focus:outline-none transform active:scale-95 transition-transform"
                    >
                        <div className="w-9 h-9 bg-gradient-to-br from-brand-accent to-brand-highlight rounded-full flex items-center justify-center text-white font-bold shadow-md border border-white/10 ring-2 ring-transparent hover:ring-brand-accent/50 transition-all">
                        {user.avatar ? (
                            <img src={user.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                        ) : (
                            user.name.charAt(0).toUpperCase()
                        )}
                        </div>
                    </button>

                    {/* Dropdown */}
                    {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-brand-800 border border-brand-700 rounded-xl shadow-2xl py-2 animate-fade-in-up overflow-hidden z-50">
                        <div className="px-4 py-3 border-b border-brand-700 bg-brand-800/50">
                        <p className="text-sm text-white font-bold truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                        {user.role === 'admin' && (
                            <span className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-brand-accent/20 text-brand-highlight border border-brand-accent/30">
                            <ShieldCheck className="w-3 h-3 mr-1" /> Admin
                            </span>
                        )}
                        </div>
                        
                        {user.role === 'admin' && onViewAdmin && (
                             <button onClick={() => { onViewAdmin(); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-brand-highlight hover:bg-brand-700 hover:text-white transition-colors flex items-center bg-brand-accent/10">
                                <Settings className="w-4 h-4 mr-2" /> Painel Admin
                            </button>
                        )}

                        <button onClick={() => { onViewFavorites(); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-brand-700 hover:text-white transition-colors flex items-center">
                            <Heart className="w-4 h-4 mr-2" /> Favoritos
                        </button>
                        
                        <button 
                            onClick={() => { onLogout(); setIsProfileMenuOpen(false); }}
                            className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center transition-colors border-t border-brand-700 mt-1 pt-2"
                        >
                        <LogOut className="w-4 h-4 mr-2" /> Sair
                        </button>
                    </div>
                    )}
                </div>
                </div>
            ) : (
                <button 
                onClick={onOpenLogin}
                className="flex items-center space-x-2 text-white bg-white/10 hover:bg-brand-accent border border-white/10 hover:border-brand-accent px-5 py-2 rounded-full transition-all duration-300 text-sm font-semibold shadow-lg shadow-black/20 hover:shadow-brand-accent/30"
                >
                <LogIn className="w-4 h-4" />
                <span>Entrar</span>
                </button>
            )}
            </div>

            {/* Mobile Actions */}
            <div className="flex md:hidden items-center space-x-4">
                <button 
                    onClick={() => {
                        setIsMobileSearchOpen(!isMobileSearchOpen);
                        setIsMenuOpen(false);
                    }} 
                    className={`text-gray-300 hover:text-white transition-colors p-2 rounded-lg ${isMobileSearchOpen ? 'bg-brand-800 text-brand-accent' : ''}`}
                >
                    <Search className="w-6 h-6" />
                </button>
                
                <button 
                    className="text-gray-300 hover:text-white transition-colors p-2 active:scale-95" 
                    onClick={() => {
                        setIsMenuOpen(!isMenuOpen);
                        setIsMobileSearchOpen(false);
                    }}
                >
                    {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>
        </div>

        {/* Mobile Search Bar (Expandable) */}
        {isMobileSearchOpen && (
            <div className="md:hidden pt-3 pb-1 animate-fade-in-up">
                <form onSubmit={handleSearchSubmit} className="relative">
                    <input
                        ref={mobileInputRef}
                        type="text"
                        placeholder="Digite o nome do anime..."
                        className="w-full bg-brand-800 text-white p-3 pl-10 rounded-xl border border-brand-700 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent outline-none shadow-lg"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                    {searchTerm && (
                        <button 
                            type="button" 
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-3.5 text-gray-500 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </form>
            </div>
        )}
      </div>

      {/* Mobile Menu (Drawer) */}
      {isMenuOpen && (
        <div className="md:hidden bg-brand-900 border-t border-brand-800 p-4 absolute w-full shadow-2xl animate-fade-in-up h-screen overflow-y-auto pb-20">
          {user && (
            <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-brand-800">
               <div className="w-12 h-12 bg-brand-accent rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                  {user.name.charAt(0)}
               </div>
               <div>
                 <p className="text-white font-bold text-lg">{user.name}</p>
                 {user.role === 'admin' && (
                     <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-brand-accent/20 text-brand-highlight mt-1">
                        Administrador
                     </span>
                 )}
               </div>
            </div>
          )}

          <nav className="flex flex-col space-y-2 text-gray-300 font-medium">
            <button onClick={() => { goHome(); setIsMenuOpen(false); }} className="hover:bg-brand-800 hover:text-brand-accent text-left px-4 py-3 rounded-lg transition-colors">Início</button>
            <button onClick={() => { onViewReleases(); setIsMenuOpen(false); }} className="hover:bg-brand-800 hover:text-brand-accent text-left px-4 py-3 rounded-lg transition-colors">Lançamentos</button>
            <button onClick={() => { onViewCategories(); setIsMenuOpen(false); }} className="hover:bg-brand-800 hover:text-brand-accent text-left px-4 py-3 rounded-lg transition-colors">Categorias</button>
            {user && <button onClick={() => { onViewFavorites(); setIsMenuOpen(false); }} className="hover:bg-brand-800 hover:text-brand-accent text-left px-4 py-3 rounded-lg transition-colors flex items-center"><Heart className="w-4 h-4 mr-2"/> Minha Lista</button>}
            
            {user?.role === 'admin' && onViewAdmin && (
                 <button onClick={() => { onViewAdmin(); setIsMenuOpen(false); }} className="bg-brand-accent/10 text-brand-highlight hover:bg-brand-accent/20 text-left px-4 py-3 rounded-lg transition-colors flex items-center"><Settings className="w-4 h-4 mr-2"/> Painel Admin</button>
            )}

            <div className="border-t border-brand-800 my-4 pt-4"></div>

            {!user ? (
               <button 
                onClick={() => { onOpenLogin(); setIsMenuOpen(false); }} 
                className="bg-brand-accent hover:bg-violet-600 text-white font-bold text-center py-3 rounded-lg shadow-lg shadow-brand-accent/20 transition-colors"
               >
                   Entrar / Cadastrar
               </button>
            ) : (
               <button 
                onClick={() => { onLogout(); setIsMenuOpen(false); }} 
                className="text-red-400 hover:bg-red-500/10 hover:text-red-300 text-left px-4 py-3 rounded-lg transition-colors flex items-center"
               >
                   <LogOut className="w-5 h-5 mr-2" /> Sair da conta
               </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};