import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../lib/api';
import { Library, Users, Star, Edit3, X, Check, UserPlus, UserMinus, Loader2, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../lib/useAuth';
import toast from 'react-hot-toast';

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

  // Follow list modals
  const [showFollowersList, setShowFollowersList] = useState(false);
  const [showFollowingList, setShowFollowingList] = useState(false);

  // Fetch profile user data
  const { data: profileUser, isLoading: loadingUser } = useQuery({
    queryKey: ['user-profile', profileId],
    queryFn: async () => {
      if (isOwnProfile) {
        const res = await api.get('/auth/me');
        return res.data.data;
      }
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
    <div className="py-8 max-w-5xl mx-auto space-y-8 px-4">
      {/* Header Perfil */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center gap-6 glass-panel p-8 rounded-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[60px] rounded-full -mr-16 -mt-16"></div>
        <div className="w-24 h-24 bg-gradient-to-tr from-primary to-secondary rounded-full flex items-center justify-center text-3xl font-heading font-black shadow-[0_0_30px_rgba(34,197,94,0.3)] shrink-0 overflow-hidden text-black z-10">
          {profileUser?.avatar_url ? (
            <img src={profileUser.avatar_url} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span>{displayName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1 z-10">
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
                <h1 className="font-heading text-3xl font-black text-white">{displayName}</h1>
                {profileUser?.role === 'admin' && (
                  <span className="px-2 py-0.5 text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full font-bold">
                    Admin
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-zinc-400 text-sm mt-3">
                <span className="flex items-center gap-1"><Library className="w-4 h-4"/> {lists?.length || 0} Listas</span>
                <button 
                  onClick={() => setShowFollowersList(true)}
                  className="flex items-center gap-1 hover:text-primary transition-colors hover:underline cursor-pointer"
                >
                  <Users className="w-4 h-4"/> {followers?.length || 0} Seguidores
                </button>
                <button 
                  onClick={() => setShowFollowingList(true)}
                  className="flex items-center gap-1 hover:text-primary transition-colors hover:underline cursor-pointer"
                >
                  <Users className="w-4 h-4"/> {following?.length || 0} Seguindo
                </button>
                <span className="flex items-center gap-1"><Star className="w-4 h-4"/> {userReviews?.length || 0} Análises</span>
              </div>
            </>
          )}
        </div>
        <div className="shrink-0 z-10">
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
      </motion.div>

      {/* Grid de Conteúdo */}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-10">
          {/* Minhas Análises */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <h2 className="font-heading text-2xl font-bold mb-5 flex items-center gap-2 text-white">
              <Star className="text-primary w-6 h-6 drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" /> Análises
            </h2>
            {userReviews?.length === 0 ? (
              <div className="glass-panel p-8 text-center rounded-xl border-dashed border-zinc-700 border">
                <p className="text-zinc-500 italic">Nenhuma análise publicada ainda.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {userReviews?.map((review: any) => (
                  <Link key={review.id} to={`/games/${review.game_id}`} className="flex gap-4 glass-panel p-4 rounded-xl glass-hover group border border-white/5">
                    {review.game_image_url && (
                      <img src={review.game_image_url} alt={review.game_name} className="w-16 h-24 object-cover rounded-lg shrink-0 shadow-xl" />
                    )}
                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-heading font-bold text-white group-hover:text-primary transition-colors truncate text-lg">{review.game_name}</h3>
                        <div className="flex items-center text-amber-400 text-xs font-black bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" /> {review.rating}/5
                        </div>
                      </div>
                      <p className="text-sm text-zinc-400 line-clamp-3 leading-relaxed">
                        {review.comment || (
                          <span className="italic opacity-50">Nenhum comentário por escrito.</span>
                        )}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Sidebar - Listas */}
        <div className="space-y-8">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-2xl font-bold flex items-center gap-2 text-white">
                <Library className="text-primary w-6 h-6 drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" /> Listas
              </h2>
              {isOwnProfile && (
                <button 
                  onClick={() => setShowCreateList(!showCreateList)}
                  className="p-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>

            {showCreateList && (
              <div className="glass-panel p-4 rounded-xl mb-6 space-y-3 border-primary/30">
                <Input
                  placeholder="Nome da lista..."
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="bg-black/40 border-white/10"
                />
                <Button 
                  className="w-full h-9 text-xs" 
                  onClick={() => {
                    if (!newListName.trim()) return;
                    createListMutation.mutate({ name: newListName });
                  }}
                  isLoading={createListMutation.isPending}
                >
                  Criar
                </Button>
              </div>
            )}

            {lists?.length === 0 ? (
              <p className="text-zinc-500 italic px-1">O usuário ainda não criou listas.</p>
            ) : (
              <div className="space-y-3">
                {lists?.map((list: any) => (
                  <div key={list.id} className="glass-panel p-5 rounded-xl glass-hover border border-white/5 relative group">
                    <Link to={`/lists/${list.id}`} className="block">
                      <h3 className="font-heading font-bold text-white group-hover:text-primary transition-colors truncate">{list.name}</h3>
                      <p className="text-xs text-zinc-500 font-medium mt-1">{list.game_ids?.length || 0} jogos</p>
                    </Link>
                    {isOwnProfile && (
                      <button
                        onClick={() => deleteListMutation.mutate(list.id)}
                        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition-all p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* User Connection Modals */}
      {(showFollowersList || showFollowingList) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => { setShowFollowersList(false); setShowFollowingList(false); }}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md glass-panel rounded-2xl shadow-2xl relative z-10 overflow-hidden"
          >
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h3 className="font-bold text-white">
                {showFollowersList ? 'Seguidores' : 'Seguindo'}
              </h3>
              <button 
                onClick={() => { setShowFollowersList(false); setShowFollowingList(false); }}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {(showFollowersList ? followers : following)?.length === 0 ? (
                <div className="p-12 text-center text-zinc-500 italic">
                  Nenhum usuário por aqui.
                </div>
              ) : (
                <div className="space-y-1">
                  {(showFollowersList ? followers : following)?.map((u: any) => (
                    <Link 
                      key={u.id}
                      to={`/profile/${u.id}`}
                      onClick={() => { setShowFollowersList(false); setShowFollowingList(false); }}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
                    >
                      <div className="w-10 h-10 bg-gradient-to-tr from-primary/50 to-secondary/50 rounded-full flex items-center justify-center text-sm font-bold text-white border border-white/10 overflow-hidden">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt={u.username} className="w-full h-full object-cover" />
                        ) : (
                          u.username?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white group-hover:text-primary transition-colors truncate">{u.username}</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wider">{u.role === 'admin' ? 'Administrador' : 'Membro'}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="p-3 border-t border-white/5 bg-zinc-900/50 flex justify-end">
               <Button size="sm" variant="secondary" onClick={() => { setShowFollowersList(false); setShowFollowingList(false); }}>Fechar</Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
