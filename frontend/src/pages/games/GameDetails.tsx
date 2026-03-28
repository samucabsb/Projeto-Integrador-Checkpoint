import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Star, MessageSquare } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function GameDetails() {
  const { id } = useParams();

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

  if (isLoading) return <div className="p-12 text-center text-primary">Carregando...</div>;
  if (!game) return <div className="p-12 text-center text-red-400">Jogo não encontrado.</div>;

  return (
    <div className="py-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-full md:w-1/3 aspect-[3/4] rounded-2xl bg-zinc-900 border border-border shadow-2xl overflow-hidden shrink-0">
          {game.image_url ? (
            <img src={game.image_url} alt={game.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600">No Image</div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          <h1 className="text-4xl md:text-5xl font-black text-white">{game.name}</h1>
          <div className="flex items-center gap-4 text-sm text-zinc-400 font-medium">
            <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full">
              {game.genre}
            </span>
            <span>Estreia: {game.release_date ? new Date(game.release_date).getFullYear() : 'TBA'}</span>
          </div>

          <p className="mt-4 text-lg text-zinc-300">
            Uma obra memorável no universo dos games. Interaja publicando sua nota e sua análise para conectar com a comunidade Checkpoint.
          </p>
          
          <div className="pt-6 flex gap-4">
            <Button size="lg" className="gap-2">
              <Star className="w-5 h-5" /> Avaliar (Pendente)
            </Button>
            <Button variant="secondary" size="lg" className="gap-2">
               Adicionar à Lista (Pendente)
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="pt-8 border-t border-border">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <MessageSquare className="w-6 h-6 text-primary" /> Análises da Comunidade
        </h2>

        {reviews?.length === 0 ? (
          <p className="text-zinc-500 italic">Seja o primeiro a avaliar este jogo!</p>
        ) : (
          <div className="grid gap-4">
             {reviews?.map((review: any) => (
                <div key={review.id} className="p-5 glass rounded-xl border-border/50">
                   <div className="flex items-center gap-2 mb-3">
                     <span className="font-medium text-primary">User #{review.user_id}</span>
                     <div className="flex items-center text-amber-400 text-sm ml-auto font-bold bg-amber-400/10 px-2 py-1 rounded">
                       <Star className="w-4 h-4 fill-amber-400 mr-1" /> {review.rating}/5
                     </div>
                   </div>
                   <p className="text-zinc-300 leading-relaxed text-sm">
                     {review.comment || 'Nenhum comentário por escrito.'}
                   </p>
                </div>
             ))}
          </div>
        )}
      </div>

    </div>
  );
}
