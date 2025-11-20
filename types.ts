export interface Episode {
  id: string;
  number: number;
  title: string;
  thumbnail: string;
  duration: string;
  videoUrl?: string; // URL direta para upload manual (MP4/Embed)
}

export interface Anime {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  bannerImage: string;
  rating: number;
  genres: string[];
  releaseYear: number;
  status: 'Em Lançamento' | 'Completo';
  episodes: Episode[];
  isCustom?: boolean; // Flag para identificar animes adicionados manualmente
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export interface User {
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  timestamp: number;
  likes: number;
}