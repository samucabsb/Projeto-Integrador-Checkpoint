import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Loader2, Zap, Star, UserPlus, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';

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
    },
    refetchInterval: 30000,
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'review':
        return <MessageSquare className="w-5 h-5 text-amber-400" />;
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-400" />;
      default:
        return <Star className="w-5 h-5 text-primary" />;
    }
  };

  const getActivityText = (item: FeedItem) => {
    switch (item.type) {
      case 'review':
        return 'publicou uma nova análise de jogo';
      case 'follow':
        return 'começou a seguir um novo usuário';
      default:
        return 'realizou uma atividade';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'review':
        return 'border-l-amber-500/50';
      case 'follow':
        return 'border-l-green-500/50';
      default:
        return 'border-l-primary/50';
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Zap className="text-primary w-8 h-8"/> 
          Feed
        </h1>
        <p className="text-zinc-400 mt-2">Fique por dentro das atividades dos seus amigos.</p>
      </div>

      <div className="space-y-3">
        {isLoading && (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-center">
            Erro ao carregar o feed. Verifique se o servidor está rodando.
          </div>
        )}

        {!isLoading && feedData?.length === 0 && (
          <div className="glass p-12 text-center rounded-2xl">
            <Zap className="w-12 h-12 text-primary mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium text-white mb-2">Muito Calmo Por Aqui</h3>
            <p className="text-zinc-400">
              Siga outros usuários na página de <Link to="/users" className="text-primary hover:underline">Comunidade</Link> para ver suas atividades no seu feed.
            </p>
          </div>
        )}

        {feedData?.map(item => (
          <div key={item.id} className={`glass p-5 rounded-xl transition hover:border-primary/30 border-l-4 ${getActivityColor(item.type)}`}>
            <div className="flex gap-4">
              <Link to={`/profile/${item.actor_id}`} className="shrink-0">
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-white font-bold text-sm border border-border">
                  {item.actor_username?.charAt(0).toUpperCase() || '?'}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 mb-1">
                  {getActivityIcon(item.type)}
                  <div className="text-sm text-zinc-400">
                    <Link to={`/profile/${item.actor_id}`} className="font-semibold text-zinc-200 hover:text-primary transition-colors">
                      {item.actor_username}
                    </Link>{' '}
                    {getActivityText(item)}
                  </div>
                </div>
                <div className="text-xs text-zinc-500 ml-7">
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
