import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Star, MessageSquare, X, List, Plus, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../lib/useAuth';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

function StarRating({ rating, onRate, interactive = false }: { rating: number; onRate?: (r: number) => void; interactive?: boolean }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onRate?.(star)}
          onMouseEnter={() => interactive && setHover(star)}
          onMouseLeave={() => interactive && setHover(0)}
          className={`transition-all duration-150 ${interactive ? 'cursor-pointer hover:scale-125' : 'cursor-default'}`}
        >
          <Star
            className={`w-7 h-7 transition-colors ${
              star <= (hover || rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-zinc-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function GameDetails() {
  const { id } = useParams();
  const authUser = useAuth();
  const queryClient = useQueryClient();

  // Review modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');

  // Add to list modal state
  const [showListModal, setShowListModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  const { data: game, isLoading } = useQuery({
    queryKey: ['game', id],
    queryFn: async () => {
      const res = await api.get(`/games/${id}`);
      return res.data.data;
    }
  });

  const { data: reviews } = useQuery({
    queryKey: ['game-reviews', id],
    queryFn: async () => {
      const res = await api.get(`/reviews/game/${id}`);
      return res.data.data;
    }
  });

  const { data: userLists } = useQuery({
    queryKey: ['my-lists', authUser?.id],
    queryFn: async () => {
      const res = await api.get(`/lists/user/${authUser?.id}`);
      return res.data.data;
    },
    enabled: !!authUser?.id
  });

  // Create review mutation
  const createReview = useMutation({
    mutationFn: async (data: { game_id: number; rating: number; comment?: string }) => {
      const res = await api.post('/reviews', data);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Análise publicada com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['game-reviews', id] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      setShowReviewModal(false);
      setReviewRating(0);
      setReviewComment('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao publicar análise');
    }
  });

  // Create list mutation
  const createList = useMutation({
    mutationFn: async (data: { name: string; game_ids?: number[] }) => {
      const res = await api.post('/lists', data);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Lista criada e jogo adicionado!');
      queryClient.invalidateQueries({ queryKey: ['my-lists'] });
      setShowListModal(false);
      setNewListName('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao criar lista');
    }
  });

  // Add game to existing list mutation
  const addToList = useMutation({
    mutationFn: async (listId: number) => {
      const res = await api.post(`/lists/${listId}/jogos`, { game_id: Number(id) });
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Jogo adicionado à lista!');
      queryClient.invalidateQueries({ queryKey: ['my-lists'] });
      setShowListModal(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao adicionar jogo');
    }
  });

  const handleSubmitReview = () => {
    if (reviewRating === 0) {
      toast.error('Selecione uma nota de 1 a 5');
      return;
    }
    createReview.mutate({
      game_id: Number(id),
      rating: reviewRating,
      comment: reviewComment || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!game) return <div className="p-12 text-center text-red-400">Jogo não encontrado.</div>;

  const avgRating = reviews?.length
    ? (reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="py-6 space-y-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-full md:w-1/3 aspect-[3/4] rounded-2xl bg-zinc-900 border border-border shadow-2xl overflow-hidden shrink-0">
          {game.image_url ? (
            <img src={game.image_url} alt={game.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600">Sem Imagem</div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">{game.name}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400 font-medium">
            <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full">
              {game.genre}
            </span>
            <span>Estreia: {game.release_date ? new Date(game.release_date).getFullYear() : 'TBA'}</span>
            {avgRating && (
              <span className="flex items-center gap-1 px-3 py-1 bg-amber-400/10 text-amber-400 border border-amber-400/20 rounded-full font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> {avgRating}
              </span>
            )}
          </div>

          <p className="mt-4 text-base text-zinc-300 leading-relaxed">
            {game.description || 'Interaja publicando sua nota e análise para conectar com a comunidade Checkpoint.'}
          </p>
          
          <div className="pt-6 flex flex-wrap gap-3">
            <Button size="lg" className="gap-2" onClick={() => setShowReviewModal(true)}>
              <Star className="w-5 h-5" /> Avaliar
            </Button>
            <Button variant="secondary" size="lg" className="gap-2" onClick={() => setShowListModal(true)}>
              <List className="w-5 h-5" /> Adicionar à Lista
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="pt-8 border-t border-border">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <MessageSquare className="w-6 h-6 text-primary" /> Análises da Comunidade
          {reviews?.length > 0 && <span className="text-sm font-normal text-zinc-500">({reviews.length})</span>}
        </h2>

        {reviews?.length === 0 ? (
          <p className="text-zinc-500 italic">Seja o primeiro a avaliar este jogo!</p>
        ) : (
          <div className="grid gap-4">
             {reviews?.map((review: any) => (
                <div key={review.id} className="p-5 glass rounded-xl border-border/50">
                   <div className="flex items-center gap-3 mb-3">
                     <Link to={`/profile/${review.user_id}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                       <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                         {(review.username || 'U').charAt(0).toUpperCase()}
                       </div>
                       <span className="font-medium text-primary">{review.username || `User #${review.user_id}`}</span>
                     </Link>
                     <div className="flex items-center text-amber-400 text-sm ml-auto font-bold bg-amber-400/10 px-2 py-1 rounded">
                       <Star className="w-4 h-4 fill-amber-400 mr-1" /> {review.rating}/5
                     </div>
                   </div>
                   <p className="text-zinc-300 leading-relaxed text-sm">
                     {review.comment || 'Nenhum comentário por escrito.'}
                   </p>
                   {review.created_at && (
                     <p className="text-xs text-zinc-500 mt-2">
                       {formatDistanceToNow(new Date(review.created_at), { addSuffix: true, locale: ptBR })}
                     </p>
                   )}
                </div>
             ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowReviewModal(false)}>
          <div className="w-full max-w-md glass rounded-2xl border border-white/10 shadow-2xl p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Avaliar {game.name}</h3>
              <button onClick={() => setShowReviewModal(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Sua Nota</label>
              <StarRating rating={reviewRating} onRate={setReviewRating} interactive />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Comentário (opcional)</label>
              <textarea
                className="flex w-full rounded-md border border-border bg-card/50 px-3 py-2 text-sm ring-offset-background placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all min-h-[100px] resize-none"
                placeholder="Compartilhe sua experiência com este jogo..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                maxLength={1000}
              />
              <p className="text-xs text-zinc-500 text-right">{reviewComment.length}/1000</p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowReviewModal(false)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={handleSubmitReview} isLoading={createReview.isPending}>
                Publicar Análise
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add to List Modal */}
      {showListModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowListModal(false)}>
          <div className="w-full max-w-md glass rounded-2xl border border-white/10 shadow-2xl p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Adicionar à Lista</h3>
              <button onClick={() => setShowListModal(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Existing lists */}
            {userLists?.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Suas Listas</label>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {userLists.map((list: any) => (
                    <button
                      key={list.id}
                      onClick={() => addToList.mutate(list.id)}
                      className="w-full text-left p-3 glass rounded-lg hover:border-primary/50 transition-all flex items-center justify-between group"
                    >
                      <span className="text-sm text-white">{list.name}</span>
                      <span className="text-xs text-zinc-500 group-hover:text-primary transition-colors">
                        {list.game_ids?.length || 0} jogos
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Create new list */}
            <div className="space-y-2 pt-2 border-t border-border">
              <label className="text-sm font-medium text-zinc-300 pt-2 block">Criar Nova Lista</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Nome da lista..."
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={() => {
                    if (!newListName.trim()) {
                      toast.error('Digite um nome para a lista');
                      return;
                    }
                    createList.mutate({ name: newListName, game_ids: [Number(id)] });
                  }}
                  isLoading={createList.isPending}
                  size="icon"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
