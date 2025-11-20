import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Film, Image as ImageIcon, Link as LinkIcon, Play } from 'lucide-react';
import { Anime, Episode } from '../types';

interface AdminPanelProps {
  onSaveAnime: (anime: Anime) => void;
  onDeleteAnime: (id: string) => void;
  customAnimes: Anime[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onSaveAnime, onDeleteAnime, customAnimes }) => {
  const [activeTab, setActiveTab] = useState<'new' | 'list'>('new');
  
  // Form States
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [cover, setCover] = useState('');
  const [banner, setBanner] = useState('');
  const [genres, setGenres] = useState('');
  const [episodes, setEpisodes] = useState<Episode[]>([]);

  // Episode Form
  const [epTitle, setEpTitle] = useState('');
  const [epLink, setEpLink] = useState('');
  const [epNumber, setEpNumber] = useState(1);

  const handleAddEpisode = () => {
    if (!epTitle || !epLink) return;
    
    const newEp: Episode = {
      id: `custom-ep-${Date.now()}`,
      number: epNumber,
      title: epTitle,
      thumbnail: cover || 'https://via.placeholder.com/300x200',
      duration: '24:00',
      videoUrl: epLink
    };

    setEpisodes([...episodes, newEp]);
    setEpTitle('');
    setEpLink('');
    setEpNumber(prev => prev + 1);
  };

  const handleSave = () => {
    if (!title || !cover) {
      alert("Título e Capa são obrigatórios!");
      return;
    }

    const newAnime: Anime = {
      id: `custom-${Date.now()}`,
      title,
      description: desc || 'Sem descrição.',
      coverImage: cover,
      bannerImage: banner || cover,
      rating: 10,
      genres: genres.split(',').map(g => g.trim()).filter(g => g),
      releaseYear: new Date().getFullYear(),
      status: 'Completo',
      episodes: episodes,
      isCustom: true
    };

    onSaveAnime(newAnime);
    
    // Reset Form
    setTitle('');
    setDesc('');
    setCover('');
    setBanner('');
    setGenres('');
    setEpisodes([]);
    setEpNumber(1);
    alert("Anime adicionado com sucesso!");
    setActiveTab('list');
  };

  return (
    <div className="container mx-auto px-4 py-8 pt-24 min-h-screen">
      <h2 className="text-3xl font-bold text-white mb-8 border-l-4 border-brand-accent pl-4">
        Painel Administrativo
      </h2>

      <div className="flex space-x-4 mb-8">
        <button 
          onClick={() => setActiveTab('new')}
          className={`px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'new' ? 'bg-brand-accent text-white' : 'bg-brand-800 text-gray-400'}`}
        >
          Adicionar Novo Anime
        </button>
        <button 
          onClick={() => setActiveTab('list')}
          className={`px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'list' ? 'bg-brand-accent text-white' : 'bg-brand-800 text-gray-400'}`}
        >
          Gerenciar Uploads ({customAnimes.length})
        </button>
      </div>

      {activeTab === 'new' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Anime Details Form */}
          <div className="bg-brand-900 border border-brand-800 p-6 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <Film className="mr-2 text-brand-accent" /> Dados do Anime
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Título do Anime</label>
                <input className="w-full bg-brand-800 border border-brand-700 rounded p-2 text-white" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex: Meu Anime Customizado" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Sinopse</label>
                <textarea className="w-full bg-brand-800 border border-brand-700 rounded p-2 text-white" value={desc} onChange={e => setDesc(e.target.value)} rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1">URL da Capa (Imagem)</label>
                    <div className="flex">
                        <ImageIcon className="w-10 h-10 p-2 bg-brand-800 text-gray-500 rounded-l border-y border-l border-brand-700" />
                        <input className="w-full bg-brand-800 border border-brand-700 rounded-r p-2 text-white" value={cover} onChange={e => setCover(e.target.value)} placeholder="https://..." />
                    </div>
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-1">URL do Banner (Opcional)</label>
                    <input className="w-full bg-brand-800 border border-brand-700 rounded p-2 text-white" value={banner} onChange={e => setBanner(e.target.value)} placeholder="https://..." />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Gêneros (separados por vírgula)</label>
                <input className="w-full bg-brand-800 border border-brand-700 rounded p-2 text-white" value={genres} onChange={e => setGenres(e.target.value)} placeholder="Ação, Isekai, Comédia" />
              </div>
            </div>
          </div>

          {/* Episodes Form */}
          <div className="bg-brand-900 border border-brand-800 p-6 rounded-xl">
             <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <Play className="mr-2 text-brand-accent" /> Adicionar Episódios
            </h3>
            
            <div className="bg-brand-800/50 p-4 rounded-lg mb-4 border border-brand-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                        <label className="text-xs text-gray-400">Número</label>
                        <input type="number" className="w-full bg-brand-900 border border-brand-700 rounded p-2 text-white" value={epNumber} onChange={e => setEpNumber(parseInt(e.target.value))} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-400">Título do Episódio</label>
                        <input className="w-full bg-brand-900 border border-brand-700 rounded p-2 text-white" value={epTitle} onChange={e => setEpTitle(e.target.value)} placeholder="Ex: O Início" />
                    </div>
                </div>
                <div className="mb-3">
                    <label className="text-xs text-gray-400 font-bold text-brand-highlight">LINK DO VÍDEO (MP4, M3U8 ou Embed)</label>
                    <div className="flex">
                        <LinkIcon className="w-10 h-10 p-2 bg-brand-900 text-brand-accent rounded-l border-y border-l border-brand-700" />
                        <input className="w-full bg-brand-900 border border-brand-700 rounded-r p-2 text-white" value={epLink} onChange={e => setEpLink(e.target.value)} placeholder="https://meu-link.com/video.mp4" />
                    </div>
                </div>
                <button onClick={handleAddEpisode} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded transition-colors flex justify-center items-center">
                    <Plus className="w-4 h-4 mr-2" /> Adicionar Episódio à Lista
                </button>
            </div>

            {/* Lista Temporária */}
            <div className="mt-4">
                <h4 className="text-sm font-bold text-gray-400 mb-2">Episódios Prontos ({episodes.length})</h4>
                <div className="max-h-48 overflow-y-auto space-y-2 custom-scrollbar">
                    {episodes.map((ep, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-brand-800 p-2 rounded border border-brand-700">
                            <span className="text-sm text-white">Ep {ep.number}: {ep.title}</span>
                            <span className="text-xs text-gray-500 truncate max-w-[150px]">{ep.videoUrl}</span>
                        </div>
                    ))}
                    {episodes.length === 0 && <p className="text-gray-600 text-xs italic">Nenhum episódio adicionado ainda.</p>}
                </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="lg:col-span-2 flex justify-end mt-4">
             <button 
                onClick={handleSave}
                disabled={episodes.length === 0}
                className="bg-brand-accent hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-brand-accent/20 flex items-center"
            >
                <Save className="w-5 h-5 mr-2" /> Salvar Anime no Site
            </button>
          </div>
        </div>
      ) : (
        // LIST VIEW
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customAnimes.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-500">
                  Nenhum upload realizado ainda.
              </div>
          ) : (
              customAnimes.map(anime => (
                  <div key={anime.id} className="bg-brand-900 border border-brand-800 rounded-xl overflow-hidden flex">
                      <img src={anime.coverImage} className="w-24 h-auto object-cover" />
                      <div className="p-4 flex-1">
                          <h3 className="font-bold text-white">{anime.title}</h3>
                          <p className="text-xs text-gray-400 mb-2">{anime.episodes.length} Episódios</p>
                          <div className="flex justify-between items-center mt-4">
                              <span className="text-xs bg-brand-accent/20 text-brand-highlight px-2 py-1 rounded">Custom</span>
                              <button onClick={() => onDeleteAnime(anime.id)} className="text-red-400 hover:text-red-300">
                                  <Trash2 className="w-5 h-5" />
                              </button>
                          </div>
                      </div>
                  </div>
              ))
          )}
        </div>
      )}
    </div>
  );
};