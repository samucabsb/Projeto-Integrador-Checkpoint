import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { User, Library, Users } from 'lucide-react';

export default function Profile() {
  const { id } = useParams();

  const { data: lists, isLoading: loadingLists } = useQuery({
    queryKey: ['user-lists', id],
    queryFn: async () => {
      const res = await api.get(`/lists/user/${id}`);
      return res.data.data;
    }
  });

  const { data: followers } = useQuery({
    queryKey: ['user-followers', id],
    queryFn: async () => {
      const res = await api.get(`/follows/${id}/followers`);
      return res.data.data;
    }
  });

  if (loadingLists) return <div className="p-12 text-center text-primary">Carregando perfil...</div>;

  return (
    <div className="py-8 max-w-4xl mx-auto">
      {/* Header Perfil */}
      <div className="flex items-center gap-6 glass p-8 rounded-2xl mb-8">
        <div className="w-24 h-24 bg-gradient-to-tr from-primary to-purple-500 rounded-full flex items-center justify-center text-3xl font-bold shadow-[0_0_30px_rgba(99,102,241,0.3)]">
          <User className="text-white w-10 h-10" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Usuário #{id}</h1>
          <div className="flex gap-4 text-zinc-400 text-sm">
            <span className="flex items-center gap-1"><Library className="w-4 h-4"/> {lists?.length || 0} Listas</span>
            <span className="flex items-center gap-1"><Users className="w-4 h-4"/> {followers?.length || 0} Seguidores</span>
          </div>
        </div>
      </div>

      {/* Listas do Usuário */}
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <Library className="text-primary w-6 h-6" /> Suas Listas
      </h2>
      
      {lists?.length === 0 ? (
        <p className="text-zinc-500">Este usuário não possui nenhuma lista pública.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {lists?.map((list: any) => (
             <div key={list.id} className="p-6 glass rounded-xl border-border/40 hover:border-primary/50 transition">
               <h3 className="text-xl font-bold text-white mb-2">{list.name}</h3>
               <p className="text-sm text-zinc-400">
                 {list.game_ids?.length || 0} jogos nela.
               </p>
             </div>
          ))}
        </div>
      )}
    </div>
  );
}
