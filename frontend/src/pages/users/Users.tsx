import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Users as UsersIcon, UserPlus, UserMinus, Loader2, Search } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../lib/useAuth';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function UsersPage() {
  const authUser = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: async () => {
      const res = await api.get('/auth/users');
      return res.data.data;
    }
  });

  // Fetch who the current user is following
  const { data: myFollowing } = useQuery({
    queryKey: ['my-following', authUser?.id],
    queryFn: async () => {
      const res = await api.get(`/follows/${authUser?.id}/following`);
      return res.data.data;
    },
    enabled: !!authUser?.id
  });

  const followMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await api.post('/follows', { following_id: userId });
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Seguindo!');
      queryClient.invalidateQueries({ queryKey: ['my-following'] });
      queryClient.invalidateQueries({ queryKey: ['all-users'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao seguir');
    }
  });

  const unfollowMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await api.delete(`/follows/${userId}`);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Deixou de seguir');
      queryClient.invalidateQueries({ queryKey: ['my-following'] });
      queryClient.invalidateQueries({ queryKey: ['all-users'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao deixar de seguir');
    }
  });

  const followingIds = new Set(myFollowing?.map((u: any) => u.id) || []);
  
  const filteredUsers = users?.filter((u: any) => 
    u.id !== authUser?.id && 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="py-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <UsersIcon className="text-primary w-8 h-8"/>
          Comunidade
        </h1>
        <p className="text-zinc-400 mt-2">Descubra e siga outros jogadores.</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Buscar por username..."
          className="w-full h-10 bg-card/60 border border-border rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-zinc-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {filteredUsers.length === 0 && !isLoading && (
        <div className="glass p-12 text-center rounded-2xl">
          <UsersIcon className="w-12 h-12 text-primary mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-medium text-white mb-2">Nenhum Usuário Encontrado</h3>
          <p className="text-zinc-400">Tente um termo de busca diferente.</p>
        </div>
      )}

      <div className="space-y-3">
        {filteredUsers.map((user: any) => {
          const isFollowingUser = followingIds.has(user.id);
          return (
            <div key={user.id} className="glass p-4 rounded-xl flex items-center gap-4 hover:border-primary/30 transition">
              <Link to={`/profile/${user.id}`} className="shrink-0">
                <div className="w-12 h-12 bg-gradient-to-tr from-primary to-purple-500 rounded-full flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    user.username.charAt(0).toUpperCase()
                  )}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${user.id}`} className="font-semibold text-white hover:text-primary transition-colors">
                  {user.username}
                </Link>
                {user.role === 'admin' && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-amber-400/20 text-amber-400 border border-amber-400/30 rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <div className="shrink-0">
                {isFollowingUser ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => unfollowMutation.mutate(user.id)}
                    isLoading={unfollowMutation.isPending}
                  >
                    <UserMinus className="w-4 h-4" /> Seguindo
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="gap-1.5"
                    onClick={() => followMutation.mutate(user.id)}
                    isLoading={followMutation.isPending}
                  >
                    <UserPlus className="w-4 h-4" /> Seguir
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
