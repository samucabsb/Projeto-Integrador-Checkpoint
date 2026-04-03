import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/useAuth';
import { Loader2, Plus, List as ListIcon, Gamepad2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

interface ListData {
  id: number;
  name: string;
  created_at: string;
  game_ids: number[];
  games?: { id: number; image_url: string | null }[];
}

export default function Lists() {
  const authUser = useAuth();
  const queryClient = useQueryClient();

  const { data: lists, isLoading } = useQuery({
    queryKey: ['lists', authUser?.id],
    queryFn: async () => {
      const res = await api.get(`/lists/user/${authUser?.id}`);
      return res.data.data as ListData[];
    },
    enabled: !!authUser?.id,
  });

  const createListMutation = useMutation({
    mutationFn: async (name: string) => {
      return api.post('/lists', { name });
    },
    onSuccess: () => {
      toast.success('Lista criada com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['lists', authUser?.id] });
    },
    onError: () => {
      toast.error('Erro ao criar lista.');
    }
  });

  const handleCreateList = () => {
    const name = window.prompt('Nome da nova lista:');
    if (name) {
      createListMutation.mutate(name);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <ListIcon className="text-primary w-8 h-8" /> 
            Minhas Listas
          </h1>
          <p className="text-zinc-400 mt-2">Organize seus jogos favoritos, backlog e muito mais.</p>
        </div>
        <Button onClick={handleCreateList} disabled={createListMutation.isPending} className="gap-2">
          {createListMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Nova Lista
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : lists?.length === 0 ? (
        <div className="glass p-12 text-center rounded-2xl border-dashed border-zinc-700 border-2">
          <ListIcon className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">Nenhuma lista encontrada</h3>
          <p className="text-zinc-400">Você ainda não tem listas. Que tal criar uma agora?</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists?.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}`}>
              <div className="glass rounded-xl p-5 hover:border-primary/50 transition-all cursor-pointer h-full flex flex-col group">
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-primary transition-colors">{list.name}</h3>
                
                <div className="grid grid-cols-2 gap-2 flex-1 mt-auto">
                   {/* Preview grid */}
                   {[...Array(4)].map((_, i) => {
                     const game = list.games?.[i];
                     if (game && game.image_url) {
                       return (
                         <div key={i} className="bg-zinc-800/50 flex items-center justify-center rounded aspect-[3/4] border border-white/5 overflow-hidden">
                           <img src={game.image_url} alt="Cover" className="w-full h-full object-cover" />
                         </div>
                       );
                     }
                     if (i === 3 && list.game_ids.length > 4) {
                       return (
                         <div key={i} className="bg-zinc-800/50 flex flex-col items-center justify-center rounded aspect-[3/4] border border-white/5 text-xs text-zinc-500 font-bold">
                           +{list.game_ids.length - 3}
                         </div>
                       );
                     }
                     return (
                       <div key={i} className="bg-zinc-800/50 flex items-center justify-center rounded aspect-[3/4] border border-white/5">
                         <Gamepad2 className="w-6 h-6 text-zinc-600" />
                       </div>
                     );
                   })}
                </div>
                
                <div className="mt-4 text-xs font-medium text-zinc-500 text-right">
                  {list.game_ids.length} {list.game_ids.length === 1 ? 'jogo' : 'jogos'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
