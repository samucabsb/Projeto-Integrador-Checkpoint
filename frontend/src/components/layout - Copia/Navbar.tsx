import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Gamepad2, LogOut, User, Users, Shield, List, Search, Trophy, Bell, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { Button } from '../ui/Button';
import { useAuth } from '../../lib/useAuth';
import { api } from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const authUser = useAuth();
  const queryClient = useQueryClient();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 400);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Real-time search
  const { data: searchResults, isLoading: loadingSearch } = useQuery({
    queryKey: ['quick-search', debouncedSearch],
    queryFn: async () => {
      if (debouncedSearch.length < 2) return [];
      const res = await api.get('/games', { params: { search: debouncedSearch, limit: 5 } });
      return res.data.data;
    },
    enabled: debouncedSearch.length >= 2,
  });

  // Notifications logic
  const { data: notifications, isLoading: loadingNotifs } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications');
      return res.data.data;
    },
    enabled: !!authUser && showNotifications
  });

  const { data: unreadCount } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread-count');
      return res.data.data.count;
    },
    enabled: !!authUser,
    refetchInterval: 30000 
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      await api.put('/notifications/mark-all-read');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const markAsRead = useMutation({
    mutationFn: async (id: number) => {
      await api.put(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  useEffect(() => {
    // Clear search term and close results when navigating away
    if (location.pathname !== '/games') {
      setSearchTerm('');
    }
    setShowSearchResults(false);
  }, [location.pathname]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      navigate(`/games?search=${encodeURIComponent(searchTerm.trim())}`);
      setShowSearchResults(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('checkpoint_access_token');
    localStorage.removeItem('checkpoint_refresh_token');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b-0 border-white/5">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
              <Gamepad2 className="w-6 h-6 text-primary group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className="font-heading font-black text-xl text-white tracking-tight">
              Checkpoint
            </span>
          </Link>
        
        {/* Search */}
        <div className="flex-1 max-w-sm mx-4 relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text"
              placeholder="Buscar jogos..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              onKeyDown={handleKeyDown}
              className="w-full bg-black/40 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          {/* Quick Search Dropdown */}
          {showSearchResults && searchTerm.length >= 2 && (
            <>
              <div 
                className="fixed inset-0 z-[55]" 
                onClick={() => setShowSearchResults(false)} 
              />
              <div className="absolute top-full left-0 right-0 mt-2 glass-panel rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-[60] py-2">
                {loadingSearch ? (
                  <div className="p-4 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>
                ) : searchResults?.length === 0 ? (
                  <div className="p-4 text-center text-zinc-500 text-xs italic">Nenhum jogo encontrado para "{searchTerm}"</div>
                ) : (
                  <>
                    <div className="px-4 py-1 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Resultados Sugeridos</div>
                    {searchResults?.map((game: any) => (
                      <Link 
                        key={game.id} 
                        to={`/games/${game.id}`}
                        onClick={() => {
                          setShowSearchResults(false);
                          setSearchTerm('');
                        }}
                        className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 transition-colors group"
                      >
                        <div className="w-8 h-10 bg-zinc-800 rounded overflow-hidden shrink-0">
                          {game.image_url ? (
                            <img src={game.image_url} alt={game.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Gamepad2 className="w-4 h-4 text-zinc-700" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-white font-medium truncate group-hover:text-primary transition-colors">{game.name}</div>
                          <div className="text-[10px] text-zinc-500">{game.genre || 'Sem gênero'}</div>
                        </div>
                      </Link>
                    ))}
                    <div className="mt-1 border-t border-white/5 pt-1">
                      <Link 
                        to={`/games?search=${encodeURIComponent(searchTerm)}`}
                        onClick={() => setShowSearchResults(false)}
                        className="block px-4 py-2 text-xs text-primary font-bold text-center hover:bg-primary/5 transition-colors"
                      >
                        Ver todos os resultados
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/ranking">
            <Button variant="ghost" size="sm" className="hidden lg:flex gap-1.5 text-amber-400 hover:text-amber-300 hover:bg-amber-400/10">
              <Trophy className="w-4 h-4" />
              Ranking
            </Button>
          </Link>

          <Link to="/games">
            <Button variant="ghost" size="sm" className="hidden lg:flex gap-1.5 hover:text-secondary">
              <Gamepad2 className="w-4 h-4" />
              Catálogo
            </Button>
          </Link>

          <Link to="/lists">
            <Button variant="ghost" size="sm" className="hidden lg:flex gap-1.5 hover:text-secondary">
              <List className="w-4 h-4" />
              Listas
            </Button>
          </Link>

          <Link to="/users">
            <Button variant="ghost" size="sm" className="hidden lg:flex gap-1.5">
              <Users className="w-4 h-4" />
              Comunidade
            </Button>
          </Link>
          
          <div className="relative">
            <Button 
              variant="ghost" 
              size="icon" 
              className={`relative text-zinc-400 hover:text-white transition-colors ${showNotifications ? 'text-white' : ''}`}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </Button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-[60]">
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                  <h3 className="font-bold text-white text-sm">Notificações</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={() => markAllRead.mutate()}
                      className="text-[10px] uppercase font-bold text-primary hover:text-primary/80 transition-colors"
                    >
                      Limpar todas
                    </button>
                  )}
                </div>
                <div className="max-h-[350px] overflow-y-auto">
                  {loadingNotifs ? (
                    <div className="p-8 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>
                  ) : notifications?.length === 0 ? (
                    <div className="p-8 text-center text-zinc-500 text-xs">Nenhuma notificação disponível.</div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {notifications?.map((notif: any) => (
                        <div 
                          key={notif.id} 
                          className={`p-4 hover:bg-white/5 transition-colors cursor-pointer ${!notif.read ? 'bg-primary/5' : ''}`}
                          onClick={() => !notif.read && markAsRead.mutate(notif.id)}
                        >
                          <p className="text-xs text-zinc-300 leading-snug">
                            {notif.type === 'follow' ? 'Um usuário começou a seguir você.' : notif.type === 'like' ? 'Alguém curtiu sua análise.' : 'Nova atividade.'}
                          </p>
                          <p className="text-[10px] text-zinc-500 mt-1 italic">
                            {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: ptBR })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {authUser?.role === 'admin' && (
            <Link to="/admin">
              <Button variant="ghost" size="sm" className="hidden lg:flex gap-1.5 text-amber-400">
                <Shield className="w-4 h-4" />
                Admin
              </Button>
            </Link>
          )}

          <Link to={`/profile/${authUser?.id || 1}`}>
            <Button variant="ghost" size="sm" className="gap-1.5">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">{authUser?.username || 'Perfil'}</span>
            </Button>
          </Link>

          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-zinc-400 hover:text-red-400">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
        </div>
      </div>
    </nav>
  );
}
