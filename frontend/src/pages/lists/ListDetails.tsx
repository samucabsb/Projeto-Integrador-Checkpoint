import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/useAuth';
import { Loader2, Edit3, Trash2, Calendar, Gamepad2, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';

interface GameNode {
  id: number;
  name: string;
  image_url: string;
  release_date: string;
  genre: string;
}

interface ListDetailsData {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
  games: GameNode[];
}

export default function ListDetails() {
  const { id } = useParams();
  const authUser = useAuth();
  const queryClient = useQueryClient();

  const { data: list, isLoading } = useQuery({
    queryKey: ['list', id],
    queryFn: async () => {
      const res = await api.get(`/lists/${id}`);
      return res.data.data as ListDetailsData;
    },
    enabled: !!id,
  });

  const updateLikeMutation = useMutation({
    mutationFn: async (name: string) => {
      return api.put(`/lists/${id}`, { name });
    },
    onSuccess: () => {
      toast.success('Lista renomeada com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['list', id] });
    },
    onError: () => toast.error('Erro ao renomear lista.'),
  });

  const removeGameMutation = useMutation({
    mutationFn: async (gameId: number) => {
      return api.delete(`/lists/${id}/jogos/${gameId}`);
    },
    onSuccess: () => {
      toast.success('Jogo removido da lista');
      queryClient.invalidateQueries({ queryKey: ['list', id] });
    },
    onError: () => toast.error('Erro ao remover do banco.'),
  });

  const isOwner = list?.user_id === authUser?.id;

  const handleEdit = () => {
    if (!list) return;
    const name = window.prompt('Novo nome para a lista:', list.name);
    if (name && name !== list.name) {
      updateLikeMutation.mutate(name);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!list) {
    return <div className="text-center p-24 text-zinc-400">Lista não encontrada.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="glass p-8 rounded-2xl mb-8 flex flex-col md:flex-row items-start md:items-end w-full relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
        
        <div className="flex-1 relative z-10 w-full">
          <div className="flex items-center justify-between mb-4">
             <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight flex items-center gap-3">
               <Sparkles className="text-primary w-8 h-8 lg:w-10 lg:h-10" />
               {list.name}
             </h1>
          </div>
          
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-400 mt-4">
            <span className="flex items-center gap-1.5"><Gamepad2 className="w-4 h-4 text-zinc-500" /> {list.games?.length || 0} Jogos</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-zinc-500" /> Criada em {format(new Date(list.created_at), "dd 'de' MMM, yyyy", { locale: ptBR })}</span>
          </div>
        </div>
        
        {isOwner && (
          <div className="flex gap-3 mt-6 md:mt-0 relative z-10 w-full md:w-auto">
            <Button variant="secondary" onClick={handleEdit} disabled={updateLikeMutation.isPending} className="flex-1 md:flex-none justify-center">
              <Edit3 className="w-4 h-4 mr-2" /> Editar Nome
            </Button>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-white mb-6">Jogos na Lista</h2>
        {list.games && list.games.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {list.games.map((game) => (
              <div key={game.id} className="group relative">
                <Link to={`/games/${game.id}`} className="block h-full">
                   <div className="glass rounded-xl overflow-hidden hover:border-primary/50 transition-all flex flex-col h-full bg-zinc-900/50">
                     <div className="aspect-[3/4] relative overflow-hidden">
                       {game.image_url ? (
                         <img src={game.image_url} alt={game.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                       ) : (
                         <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                           <Gamepad2 className="w-12 h-12 text-zinc-600" />
                         </div>
                       )}
                       
                       {isOwner && (
                         <button 
                           onClick={(e) => {
                             e.preventDefault();
                             if(window.confirm('Remover jogo da lista?')) removeGameMutation.mutate(game.id);
                           }}
                           className="absolute top-2 right-2 bg-red-500/90 text-white p-2 rounded-full opacity-0 translate-y-[-10px] group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-lg hover:bg-red-500"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                       )}
                     </div>
                     <div className="p-3">
                       <h3 className="font-bold text-sm text-white line-clamp-2">{game.name}</h3>
                       <p className="text-xs text-zinc-400 mt-1">{game.genre || 'Desconhecido'}</p>
                     </div>
                   </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-12 glass rounded-xl border border-dashed border-zinc-700">
             <Gamepad2 className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
             <p className="text-zinc-400">Esta lista está vazia. Adicione jogos através do Catálogo.</p>
             <Link to="/games">
               <Button className="mt-4">Ir para o Catálogo</Button>
             </Link>
          </div>
        )}
      </div>
    </div>
  );
}
