import { Anime, Episode } from '../types';

// Lista de mirrors da API Consumet
const API_MIRRORS = [
  'https://consumet-api-drab.vercel.app', 
  'https://consumet-stream.vercel.app',
  'https://api.consumet.org',
  'https://consumet-api.herokuapp.com'
];

async function fetchJson(endpoint: string) {
  for (const base of API_MIRRORS) {
    try {
      const url = `${base}${endpoint}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // Timeout curto (5s)
      
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (res.ok) {
        const data = await res.json();
        if (data.message && data.message.includes('not found')) throw new Error('Not found');
        return data;
      }
    } catch (e) {
      continue;
    }
  }
  return null;
}

export const getAnimeStream = async (animeTitle: string, episodeNumber: number): Promise<string | null> => {
  try {
    const cleanTitle = animeTitle.replace(/[^\w\s]/gi, ' ').replace(/\(\d{4}\)/, '').trim();

    // Tenta AnimeFire (PT-BR)
    console.log(`[Stream] Buscando AnimeFire: ${cleanTitle}`);
    const afSearch = await fetchJson(`/anime/animefire/${encodeURIComponent(cleanTitle)}`);
    
    if (afSearch && afSearch.results && afSearch.results.length > 0) {
      const exactMatch = afSearch.results.find((r: any) => r.title.toLowerCase() === animeTitle.toLowerCase());
      const animeId = exactMatch ? exactMatch.id : afSearch.results[0].id;
      const afInfo = await fetchJson(`/anime/animefire/info/${animeId}`);
      
      if (afInfo && afInfo.episodes) {
        const episode = afInfo.episodes.find((ep: any) => ep.number === episodeNumber);
        if (episode) {
           const afWatch = await fetchJson(`/anime/animefire/watch/${episode.id}`);
           if (afWatch && afWatch.sources && afWatch.sources.length > 0) {
             const source = afWatch.sources.find((s: any) => s.quality === 'default') || afWatch.sources[0];
             return source.url;
           }
        }
      }
    }

    // Se falhar, retorna null rapidamente para o player usar VidLink
    return null; 

  } catch (error) {
    console.error("Erro stream service:", error);
    return null;
  }
};

// Função de Fallback para o servidor "AnimeBT" (Usa GogoAnime como base robusta)
export const getAnimeBTStream = async (animeTitle: string, episodeNumber: number): Promise<string | null> => {
  try {
    const cleanTitle = animeTitle.replace(/[^\w\s]/gi, ' ').replace(/\(\d{4}\)/, '').trim();
    console.log(`[Stream BT] Buscando Backup: ${cleanTitle}`);

    // Busca no GogoAnime (Base de dados global gigantesca)
    const search = await fetchJson(`/anime/gogoanime/${encodeURIComponent(cleanTitle)}`);
    
    if (search && search.results && search.results.length > 0) {
      const animeId = search.results[0].id; // Pega o primeiro resultado (geralmente o correto no Gogo)
      const info = await fetchJson(`/anime/gogoanime/info/${animeId}`);
      
      if (info && info.episodes) {
        const episode = info.episodes.find((ep: any) => ep.number === episodeNumber);
        if (episode) {
          // Pega o link do servidor (GogoCDN/Vidstreaming)
          const watch = await fetchJson(`/anime/gogoanime/watch/${episode.id}`);
          if (watch && watch.headers && watch.headers.Referer) {
            return watch.headers.Referer; // Retorna o link do Iframe/Embed
          }
        }
      }
    }
    return null;
  } catch (e) {
    console.error("Erro AnimeBT:", e);
    return null;
  }
};