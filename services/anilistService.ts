import { Anime, Episode } from '../types';

const ANILIST_API_URL = 'https://graphql.anilist.co';

// Dicionário de tradução de Gêneros
const GENRE_TRANSLATION: { [key: string]: string } = {
  'Action': 'Ação',
  'Adventure': 'Aventura',
  'Comedy': 'Comédia',
  'Drama': 'Drama',
  'Ecchi': 'Ecchi',
  'Fantasy': 'Fantasia',
  'Horror': 'Terror',
  'Mahou Shoujo': 'Garota Mágica',
  'Mecha': 'Mecha',
  'Music': 'Música',
  'Mystery': 'Mistério',
  'Psychological': 'Psicológico',
  'Romance': 'Romance',
  'Sci-Fi': 'Ficção Científica',
  'Slice of Life': 'Cotidiano',
  'Sports': 'Esportes',
  'Supernatural': 'Sobrenatural',
  'Thriller': 'Suspense'
};

const QUERY_TRENDING = `
query ($page: Int, $perPage: Int, $search: String) {
  Page (page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
      perPage
    }
    media (search: $search, type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
      id
      title {
        romaji
        english
        native
      }
      description
      coverImage {
        extraLarge
        large
      }
      bannerImage
      averageScore
      genres
      seasonYear
      status
      episodes
      duration
      streamingEpisodes {
        title
        thumbnail
      }
    }
  }
}
`;

// Helper para limpar tags HTML da descrição do AniList (<br>, <i>, etc)
const cleanDescription = (desc: string | null): string => {
  if (!desc) return "Sem descrição disponível.";
  return desc.replace(/<[^>]*>?/gm, '');
};

// Traduz gêneros usando o dicionário
const translateGenres = (genres: string[]): string[] => {
  return genres.map(g => GENRE_TRANSLATION[g] || g);
};

// Processa episódios usando dados reais de streaming se disponíveis, ou gera mocks
const processEpisodes = (item: any): Episode[] => {
  // Tenta usar episódios reais com títulos e thumbnails
  if (item.streamingEpisodes && item.streamingEpisodes.length > 0) {
    // Muitas vezes a API retorna episódios duplicados ou desordenados, vamos tentar limpar
    return item.streamingEpisodes
      .slice(0, item.episodes || item.streamingEpisodes.length) // Limita ao total oficial ou ao que tiver disponível
      .map((ep: any, index: number) => ({
        id: `ep-${item.id}-${index}`,
        number: index + 1,
        title: ep.title || `Episódio ${index + 1}`,
        thumbnail: ep.thumbnail || item.coverImage.large, 
        duration: item.duration ? `${item.duration}:00` : '24:00'
      }));
  }

  // Fallback: Gerar baseado na contagem total se não houver dados de streaming detalhados
  const total = item.episodes || 12; // Fallback para 12 se null
  const dur = item.duration ? `${item.duration}:00` : '24:00';
  
  return Array.from({ length: total }).map((_, i) => ({
    id: `ep-${item.id}-${i}`,
    number: i + 1,
    title: `Episódio ${i + 1}`,
    thumbnail: item.coverImage.large, // Fallback para capa do anime
    duration: dur
  }));
};

export const fetchAnimes = async (search?: string): Promise<Anime[]> => {
  try {
    const variables = {
      page: 1,
      perPage: search ? 20 : 50, // Carrega mais se for a home
      search: search || undefined
    };

    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        query: QUERY_TRENDING,
        variables
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error('Erro na comunicação com AniList');
    }

    const mediaList = data.data.Page.media;

    return mediaList.map((item: any) => ({
      id: item.id.toString(),
      title: item.title.english || item.title.romaji || item.title.native,
      description: cleanDescription(item.description),
      coverImage: item.coverImage.extraLarge || item.coverImage.large,
      bannerImage: item.bannerImage || item.coverImage.extraLarge, // Fallback se não tiver banner
      rating: item.averageScore ? parseFloat((item.averageScore / 10).toFixed(1)) : 0, // Converte 0-100 para 0-10
      genres: translateGenres(item.genres).slice(0, 3), // Traduz e pega os 3 primeiros
      releaseYear: item.seasonYear || 2000,
      status: item.status === 'RELEASING' ? 'Em Lançamento' : 'Completo',
      episodes: processEpisodes(item)
    }));

  } catch (error) {
    console.error("Erro ao buscar animes:", error);
    return [];
  }
};