import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Library, Users, Star, Edit3, X, Check, UserPlus, UserMinus, Loader2, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../lib/useAuth';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { id } = useParams();
  const authUser = useAuth();
  const queryClient = useQueryClient();
  const profileId = Number(id);
  const isOwnProfile = authUser?.id === profileId;

  // Edit profile state
  const [editMode, setEditMode] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  // Create list state
  const [showCreateList, setShowCreateList] = useState(false);
  const [newListName, setNewListName] = useState('');

  // Fetch profile user data
  const { data: profileUser, isLoading: loadingUser } = useQuery({
    queryKey: ['user-profile', profileId],
    queryFn: async () => {
      if (isOwnProfile) {
        const res = await api.get('/auth/me');
        return res.data.data;
      }
      // For other users, get from users list
      const res = await api.get('/auth/users');
      return res.data.data.find((u: any) => u.id === profileId);
    },
  });

  const { data: lists, isLoading: loadingLists } = useQuery({
    queryKey: ['user-lists', profileId],
    queryFn: async () => {
      const res = await api.get(`/lists/user/${profileId}`);
      return res.data.data;
    }
  });

  const { data: followers } = useQuery({
    queryKey: ['user-followers', profileId],
    queryFn: async () => {
      const res = await api.get(`/follows/${profileId}/followers`);
      return res.data.data;
    }
  });

  const { data: following } = useQuery({
    queryKey: ['user-following', profileId],
    queryFn: async () => {
      const res = await api.get(`/follows/${profileId}/following`);
      return res.data.data;
    }
  });

  const { data: userReviews } = useQuery({
    queryKey: ['user-reviews', profileId],
    queryFn: async () => {
      const res = await api.get(`/reviews/user/${profileId}`);
      return res.data.data;
    }
  });

  // Check if current user follows this profile
  const isFollowing = followers?.some((f: any) => f.id === authUser?.id);

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (data: { username?: string; avatar_url?: string | null }) => {
      const res = await api.put('/auth/me', data);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Perfil atualizado!');
      queryClient.invalidateQueries({ queryKey: ['user-profile', profileId] });
      setEditMode(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao atualizar perfil');
    }
  });

  // Follow/Unfollow mutations
  const followMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/follows', { following_id: profileId });
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Seguindo!');
      queryClient.invalidateQueries({ queryKey: ['user-followers', profileId] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao seguir');
    }
  });

  const unfollowMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete(`/follows/${profileId}`);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Deixou de seguir');
      queryClient.invalidateQueries({ queryKey: ['user-followers', profileId] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao deixar de seguir');
    }
  });

  // Create list mutation
  const createListMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await api.post('/lists', data);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Lista criada!');
      queryClient.invalidateQueries({ queryKey: ['user-lists', profileId] });
      setShowCreateList(false);
      setNewListName('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao criar lista');
    }
  });

  // Delete list mutation
  const deleteListMutation = useMutation({
    mutationFn: async (listId: number) => {
      const res = await api.delete(`/lists/${listId}`);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Lista removida');
      queryClient.invalidateQueries({ queryKey: ['user-lists', profileId] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Erro ao remover lista');
    }
  });

  const handleSaveProfile = () => {
    const data: any = {};
    if (editUsername.trim() && editUsername !== profileUser?.username) data.username = editUsername;
    if (editAvatar.trim()) data.avatar_url = editAvatar;
    if (Object.keys(data).length === 0) {
      setEditMode(false);
      return;
    }
    updateProfile.mutate(data);
  };

  const startEdit = () => {
    setEditUsername(profileUser?.username || '');
    setEditAvatar(profileUser?.avatar_url || '');
    setEditMode(true);
  };

  if (loadingUser || loadingLists) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const displayName = profileUser?.username || `Usuário #${profileId}`;

  return (
    <div className="py-8 max-w-4xl mx-auto space-y-8">
      {/* Header Perfil */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 glass p-8 rounded-2xl">
        <div className="w-20 h-20 bg-gradient-to-tr from-primary to-purple-500 rounded-full flex items-center justify-center text-2xl font-bold shadow-[0_0_30px_rgba(109,40,217,0.3)] shrink-0 overflow-hidden">
          {profileUser?.avatar_url ? (
            <img src={profileUser.avatar_url} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white">{displayName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1">
          {editMode ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Username</label>
                <Input value={editUsername} onChange={(e) => setEditUsername(e.target.value)} placeholder="Novo username" />
              </div>
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">Avatar URL</label>
                <Input value={editAvatar} onChange={(e) => setEditAvatar(e.target.value)} placeholder="https://exemplo.com/avatar.jpg" />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSaveProfile} isLoading={updateProfile.isPending} className="gap-1">
                  <Check className="w-4 h-4" /> Salvar
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setEditMode(false)} className="gap-1">
                  <X className="w-4 h-4" /> Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-white">{displayName}</h1>
                {profileUser?.role === 'admin' && (
                  <span className="px-2 py-0.5 text-xs bg-amber-400/20 text-amber-400 border border-amber-400/30 rounded-full font-medium">
                    Admin
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-zinc-400 text-sm">
                <span className="flex items-center gap-1"><Library className="w-4 h-4"/> {lists?.length || 0} Listas</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4"/> {followers?.length || 0} Seguidores</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4"/> {following?.length || 0} Seguindo</span>
                <span className="flex items-center gap-1"><Star className="w-4 h-4"/> {userReviews?.length || 0} Análises</span>
              </div>
            </>
          )}
        </div>
        <div className="shrink-0">
          {isOwnProfile ? (
            !editMode && (
              <Button variant="secondary" size="sm" onClick={startEdit} className="gap-1.5">
                <Edit3 className="w-4 h-4" /> Editar Perfil
              </Button>
            )
          ) : (
            isFollowing ? (
              <Button variant="secondary" size="sm" onClick={() => unfollowMutation.mutate()} isLoading={unfollowMutation.isPending} className="gap-1.5">
                <UserMinus className="w-4 h-4" /> Deixar de Seguir
              </Button>
            ) : (
              <Button size="sm" onClick={() => followMutation.mutate()} isLoading={followMutation.isPending} className="gap-1.5">
                <UserPlus className="w-4 h-4" /> Seguir
              </Button>
            )
          )}
        </div>
      </div>

      {/* Reviews do Usuário */}
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Star className="text-primary w-6 h-6" /> Análises
        </h2>
        {userReviews?.length === 0 ? (
          <p className="text-zinc-500">Nenhuma análise publicada ainda.</p>
        ) : (
          <div className="grid gap-3">
            {userReviews?.map((review: any) => (
              <Link key={review.id} to={`/games/${review.game_id}`} className="flex gap-4 glass p-4 rounded-xl hover:border-primary/30 transition group">
                {review.game_image_url && (
                  <img src={review.game_image_url} alt={review.game_name} className="w-14 h-[74px] object-cover rounded-lg shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-white group-hover:text-primary transition-colors truncate">{review.game_name}</h3>
                    <div className="flex items-center text-amber-400 text-xs font-bold bg-amber-400/10 px-2 py-0.5 rounded shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 mr-1" /> {review.rating}/5
                    </div>
                  </div>
                  <p className="text-sm text-zinc-400 line-clamp-2">{review.comment || 'Sem comentário.'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Listas do Usuário */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Library className="text-primary w-6 h-6" /> Listas
          </h2>
          {isOwnProfile && (
            <Button size="sm" variant="secondary" onClick={() => setShowCreateList(!showCreateList)} className="gap-1.5">
              <Plus className="w-4 h-4" /> Criar Lista
            </Button>
          )}
        </div>

        {showCreateList && (
          <div className="glass p-4 rounded-xl mb-4 flex gap-2">
            <Input
              placeholder="Nome da nova lista..."
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newListName.trim()) {
                  createListMutation.mutate({ name: newListName });
                }
              }}
            />
            <Button
              onClick={() => {
                if (!newListName.trim()) { toast.error('Digite um nome para a lista'); return; }
                createListMutation.mutate({ name: newListName });
              }}
              isLoading={createListMutation.isPending}
            >
              Criar
            </Button>
          </div>
        )}
        
        {lists?.length === 0 ? (
          <p className="text-zinc-500">Nenhuma lista criada ainda.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {lists?.map((list: any) => (
               <div key={list.id} className="p-5 glass rounded-xl border-border/40 hover:border-primary/50 transition group">
                 <div className="flex items-center justify-between mb-2">
                   <h3 className="text-lg font-bold text-white">{list.name}</h3>
                   {isOwnProfile && (
                     <button
                       onClick={() => deleteListMutation.mutate(list.id)}
                       className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition-all"
                       title="Remover lista"
                     >
                       <X className="w-4 h-4" />
                     </button>
                   )}
                 </div>
                 <p className="text-sm text-zinc-400">
                   {list.game_ids?.length || 0} {(list.game_ids?.length || 0) === 1 ? 'jogo' : 'jogos'}
                 </p>
               </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
