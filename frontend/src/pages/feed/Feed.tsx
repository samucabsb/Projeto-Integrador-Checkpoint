import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Loader2, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface FeedItem {
  id: number;
  user_id: number;
  actor_id: number;
  actor_username: string;
  type: string;
  reference_id: number;
  created_at: string;
}

export default function Feed() {
  const { data: feedData, isLoading, error } = useQuery({
    queryKey: ['feed'],
    queryFn: async () => {
      const res = await api.get('/feed');
      return res.data.data as FeedItem[];
    }
  });

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Zap className="text-primary w-8 h-8"/> 
            Feed Interativo
          </h1>
          <p className="text-zinc-400 mt-2">Fique por dentro das atividades dos seus amigos.</p>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading && (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-center">
            Erro ao carregar o feed. Verifique se o servidor está rodando ou se tem permissões.
          </div>
        )}

        {feedData?.length === 0 && (
          <div className="glass p-12 text-center rounded-2xl">
            <h3 className="text-xl font-medium text-white mb-2">Muito Calmo Por Aqui</h3>
            <p className="text-zinc-400">
              Siga outros usuários para ver suas atividades no seu feed.
            </p>
          </div>
        )}

        {feedData?.map(item => (
          <div key={item.id} className="glass p-5 rounded-xl transition hover:border-primary/30">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-primary font-bold text-lg border border-border shrink-0">
                {item.actor_username.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="text-sm mb-1 text-zinc-400">
                  <span className="font-semibold text-zinc-200">{item.actor_username}</span>{' '}
                  {item.type === 'review' ? 'escreveu uma nova análise para um jogo.' : 'começou a seguir alguém novo.'}
                </div>
                <div className="text-xs text-zinc-500">
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true, locale: ptBR })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
