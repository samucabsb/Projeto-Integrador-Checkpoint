import { useParams, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Loader2, Users, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function ProfileConnections() {
  const { id } = useParams();
  const location = useLocation();
  const isFollowers = location.pathname.endsWith('/followers');
  const endpoint = isFollowers ? `/follows/${id}/followers` : `/follows/${id}/following`;
  const title = isFollowers ? 'Seguidores' : 'Seguindo';

  const { data: users, isLoading } = useQuery({
    queryKey: ['connections', id, isFollowers ? 'followers' : 'following'],
    queryFn: async () => {
      const res = await api.get(endpoint);
      return res.data.data;
    },
    enabled: !!id,
  });

  const { data: profileUser } = useQuery({
    queryKey: ['user-profile', id],
    queryFn: async () => {
      const res = await api.get('/auth/users');
      return res.data.data.find((u: any) => u.id === Number(id));
    },
  });

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/profile/${id}`}>
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
            <Users className="w-6 h-6 text-primary" />
            {title}
          </h1>
          <p className="text-zinc-400">
            {profileUser?.username || 'Usuário'}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : users?.length === 0 ? (
        <div className="text-center p-12 glass rounded-xl border-dashed border-zinc-700 font-medium text-zinc-500">
          Nenhum usuário encontrado.
        </div>
      ) : (
        <div className="grid gap-4">
          {users?.map((user: any) => (
            <Link key={user.id} to={`/profile/${user.id}`} className="glass p-4 rounded-xl flex items-center gap-4 hover:border-primary/50 transition">
              <div className="w-12 h-12 bg-gradient-to-tr from-primary to-purple-500 rounded-full flex items-center justify-center text-lg font-bold shadow-lg shrink-0 overflow-hidden text-white border border-border">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  user.username?.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white">{user.username}</h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
