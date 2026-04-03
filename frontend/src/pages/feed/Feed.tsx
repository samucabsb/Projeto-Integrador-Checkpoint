import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '../../lib/api';
import { Loader2, Zap, Star, UserPlus, MessageSquare, Heart, Gamepad2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button';

interface FeedItem {
  id: number;
  user_id: number;
  actor_id: number;
  actor_username: string;
  actor_avatar?: string;
  type: string;
  reference_id: number;
  created_at: string;
  review_rating?: number;
  game_name?: string;
  game_image?: string;
  likes_count?: string | number;
}

export default function Feed() {
  const queryClient = useQueryClient();

  const { 
    data, 
    isLoading, 
    error, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage,
    isFetching
  } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await api.get('/feed', { params: { limit: 10, offset: pageParam } });
      return res.data.data as FeedItem[];
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < 10) return undefined;
      return allPages.length * 10;
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (reviewId: number) => {
      return api.post(`/reviews/${reviewId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: () => toast.error('Erro ao curtir a avaliação'),
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'review': return <MessageSquare className="w-5 h-5 text-amber-400 mt-1" />;
      case 'follow': return <UserPlus className="w-5 h-5 text-green-400 mt-1" />;
      default: return <Star className="w-5 h-5 text-primary mt-1" />;
    }
  };

  const getActivityText = (item: FeedItem) => {
    switch (item.type) {
      case 'review': return 'avaliou';
      case 'follow': return 'começou a seguir um usuário';
      default: return 'realizou uma atividade';
    }
  };

  const feedItems = data?.pages.flat() || [];

  return (
    <div className="max-w-3xl mx-auto py-6 pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Zap className="text-primary w-8 h-8"/> 
          Feed
        </h1>
        <p className="text-zinc-400 mt-2">Fique por dentro das atividades dos seus amigos.</p>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass p-5 rounded-xl border-l-4 border-l-zinc-700">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 animate-pulse shrink-0"></div>
                  <div className="flex-1 space-y-3 pt-1">
                    <div className="h-4 bg-zinc-800 rounded w-1/3 animate-pulse"></div>
                    <div className="h-3 bg-zinc-800 rounded w-24 animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-center">
            Erro ao carregar o feed. Verifique se o servidor está rodando.
          </div>
        ) : (
          <>
            {feedItems.length === 0 && !isFetching && (
              <div className="glass p-12 text-center rounded-xl border border-dashed border-white/20">
                <Zap className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Seu feed está silencioso...</h3>
                <p className="text-zinc-400 mb-6 max-w-sm mx-auto">
                  Nenhuma atividade recente. Siga outras pessoas ou comece a avaliar jogos para ver o feed ganhar vida!
                </p>
                <div className="flex items-center justify-center gap-4">
                  <Link to="/games">
                    <Button variant="secondary" className="gap-2">
                      <Gamepad2 className="w-4 h-4" /> Explorar Jogos
                    </Button>
                  </Link>
                  <Link to="/users">
                    <Button variant="outline" className="gap-2">
                      <UserPlus className="w-4 h-4" /> Encontrar Pessoas
                    </Button>
                  </Link>
                </div>
              </div>
            )}

        {feedItems.map((item, index) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
            className="glass p-5 rounded-xl transition hover:border-primary/30 border-l-4 border-l-primary/50 hover:shadow-lg hover:shadow-primary/10"
          >
            <div className="flex gap-4">
              <Link to={`/profile/${item.actor_id}`} className="shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-white font-bold text-lg border border-border">
                  {item.actor_username?.charAt(0).toUpperCase() || '?'}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 mb-2">
                  {getActivityIcon(item.type)}
                  <div className="text-base text-zinc-300">
                    <Link to={`/profile/${item.actor_id}`} className="font-semibold text-white hover:text-primary transition-colors">
                      {item.actor_username}
                    </Link>{' '}
                    <span className="text-zinc-400">{getActivityText(item)}</span>
                    {item.type === 'review' && item.game_name && (
                      <span className="font-bold text-white ml-1">{item.game_name}</span>
                    )}
                  </div>
                </div>
                
                {item.type === 'review' && item.game_name && (
                  <div className="mt-3 ml-7 bg-black/40 rounded-lg p-4 border border-white/5 relative overflow-hidden flex gap-4">
                    {item.game_image && (
                      <img src={item.game_image} alt={item.game_name} className="w-16 h-20 object-cover rounded shadow-md shrink-0" />
                    )}
                    <div className="flex-1">
                       <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                           <Star key={i} className={`w-4 h-4 ${i < (item.review_rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} />
                        ))}
                       </div>
                       <div className="flex items-center gap-4 mt-4">
                         <button 
                           onClick={() => likeMutation.mutate(item.reference_id)}
                           disabled={likeMutation.isPending}
                           className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-400 transition-colors"
                         >
                           <Heart className="w-4 h-4 transition-transform hover:scale-110 active:scale-95" />
                           {item.likes_count || 0} Curtidas
                         </button>
                       </div>
                    </div>
                  </div>
                )}
                <div className="text-xs text-zinc-500 ml-7 mt-3">
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true, locale: ptBR })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

            {hasNextPage && (
              <div className="flex justify-center pt-6">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="btn btn-secondary"
                >
                  {isFetchingNextPage ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Carregar mais'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
