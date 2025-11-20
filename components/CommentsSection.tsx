import React, { useState, useEffect } from 'react';
import { Send, ThumbsUp, MessageSquare, User as UserIcon, Trash2 } from 'lucide-react';
import { Comment, User } from '../types';

interface CommentsSectionProps {
  animeId: string;
  episodeNumber: number;
  user: User | null;
  onOpenLogin: () => void;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ animeId, episodeNumber, user, onOpenLogin }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const storageKey = `comments-${animeId}-${episodeNumber}`;

  // Carregar comentários do localStorage
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setComments(JSON.parse(saved));
    } else {
      // Mock de comentários iniciais para não ficar vazio
      setComments([
        {
          id: '1',
          userId: 'mock1',
          userName: 'OtakuMaster',
          text: 'Que episódio incrível! A animação está impecável.',
          timestamp: Date.now() - 10000000,
          likes: 12
        },
        {
          id: '2',
          userId: 'mock2',
          userName: 'AnimeFan_BR',
          text: 'Não acredito que acabou assim, preciso do próximo logo!',
          timestamp: Date.now() - 5000000,
          likes: 5
        }
      ]);
    }
  }, [animeId, episodeNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    if (!user) {
        onOpenLogin();
        return;
    }

    const comment: Comment = {
      id: Date.now().toString(),
      userId: user.email, // Usando email como ID simples
      userName: user.name,
      userAvatar: user.avatar,
      text: newComment,
      timestamp: Date.now(),
      likes: 0
    };

    const updatedComments = [comment, ...comments];
    setComments(updatedComments);
    localStorage.setItem(storageKey, JSON.stringify(updatedComments));
    setNewComment('');
  };

  const handleDelete = (commentId: string) => {
    const updated = comments.filter(c => c.id !== commentId);
    setComments(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleLike = (commentId: string) => {
      const updated = comments.map(c => {
          if (c.id === commentId) {
              return { ...c, likes: c.likes + 1 };
          }
          return c;
      });
      setComments(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', { 
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className="bg-brand-900 p-6 rounded-xl border border-brand-800 mt-8 max-w-4xl mx-auto">
      <div className="flex items-center space-x-2 mb-6">
        <MessageSquare className="text-brand-accent w-6 h-6" />
        <h3 className="text-xl font-bold text-white">Comentários ({comments.length})</h3>
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="mb-8 flex gap-4">
        <div className="w-10 h-10 rounded-full bg-brand-800 flex items-center justify-center flex-shrink-0 border border-brand-700">
           {user ? (
               user.avatar ? <img src={user.avatar} className="rounded-full" /> : <span className="font-bold text-brand-accent">{user.name[0]}</span>
           ) : (
               <UserIcon className="text-gray-500 w-6 h-6" />
           )}
        </div>
        <div className="flex-1 relative">
            <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={user ? "Escreva um comentário..." : "Faça login para comentar..."}
            className="w-full bg-brand-800 text-white rounded-lg py-3 px-4 pr-12 focus:outline-none focus:ring-1 focus:ring-brand-accent border border-brand-700 placeholder-gray-500"
            disabled={!user}
            />
            <button 
                type="submit"
                disabled={!newComment.trim() && !!user}
                className="absolute right-2 top-2 p-1.5 bg-brand-accent hover:bg-violet-600 disabled:opacity-50 disabled:bg-gray-600 text-white rounded-md transition-colors"
            >
                <Send className="w-4 h-4" />
            </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4 animate-fade-in-up">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-800 to-brand-900 flex items-center justify-center flex-shrink-0 border border-brand-700 shadow-sm">
               {comment.userAvatar ? (
                   <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full rounded-full object-cover" />
               ) : (
                   <span className="font-bold text-gray-400">{comment.userName.charAt(0).toUpperCase()}</span>
               )}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm ${comment.userId === 'mock1' || comment.userId === 'mock2' ? 'text-brand-accent' : 'text-white'}`}>
                        {comment.userName}
                    </span>
                    <span className="text-xs text-gray-500">{formatDate(comment.timestamp)}</span>
                    {(comment.userId === 'mock1' || comment.role === 'admin') && (
                        <span className="bg-brand-accent/20 text-brand-highlight text-[10px] px-1.5 rounded border border-brand-accent/20">MOD</span>
                    )}
                </div>
                {user && (user.role === 'admin' || user.email === comment.userId) && (
                    <button onClick={() => handleDelete(comment.id)} className="text-gray-600 hover:text-red-500 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                )}
              </div>
              
              <p className="text-gray-300 text-sm leading-relaxed bg-brand-800/30 p-3 rounded-lg rounded-tl-none border border-brand-800/50">
                  {comment.text}
              </p>

              <div className="flex items-center gap-4 mt-2">
                  <button 
                    onClick={() => handleLike(comment.id)}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-brand-highlight transition-colors"
                  >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{comment.likes}</span>
                  </button>
                  <button className="text-xs text-gray-500 hover:text-white transition-colors">
                      Responder
                  </button>
              </div>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
            <div className="text-center py-8 text-gray-500 italic">
                Seja o primeiro a comentar neste episódio!
            </div>
        )}
      </div>
    </div>
  );
};