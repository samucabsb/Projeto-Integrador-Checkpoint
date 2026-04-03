import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '../../lib/api';
import { Gamepad2, SearchX } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

interface Game {
  id: number;
  name: string;
  genre: string | null;
  release_date: string | null;
  image_url: string | null;
}

export default function GameList() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const { data: games, isLoading } = useQuery({
    queryKey: ['games', search],
    queryFn: async () => {
      const res = await api.get('/games', { params: { search } });
      return res.data.data as Game[];
    }
  });

  return (
    <div className="py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Catálogo Oficial
        </h1>
        <p className="text-zinc-400">Descubra novos mundos, avalie seus favoritos e organize suas listas.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="group relative rounded-xl overflow-hidden glass border-white/5 shadow-xl">
              <div className="aspect-[3/4] bg-zinc-800/50 w-full animate-pulse"></div>
              <div className="absolute bottom-0 w-full p-4 space-y-2">
                <div className="h-4 bg-zinc-700/50 rounded w-3/4 animate-pulse"></div>
                <div className="h-3 bg-purple-900/30 rounded w-1/2 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {games?.map((game, index) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
              >
                <Link to={`/games/${game.id}`} className="block group relative rounded-xl overflow-hidden glass border-white/5 shadow-xl transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)] hover:-translate-y-1">
                  <div className="aspect-[3/4] bg-zinc-900 w-full overflow-hidden relative">
                  {game.image_url ? (
                    <img
                      src={game.image_url}
                      alt={game.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center opacity-30 group-hover:opacity-60 transition-opacity">
                      <Gamepad2 className="w-12 h-12 mb-2" />
                      <span className="text-xs">No Cover Image</span>
                    </div>
                  )}
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                </div>

                <div className="absolute bottom-0 w-full p-4">
                  <h3 className="text-lg font-bold text-white line-clamp-1">{game.name}</h3>
                  <p className="text-xs font-medium text-purple-300 mt-1 uppercase tracking-wider">
                    {game.genre || 'Desconhecido'}
                  </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          {games?.length === 0 && (
            <div className="text-center py-20 px-6 glass rounded-2xl flex flex-col items-center justify-center border-dashed border-white/10">
              <SearchX className="w-16 h-16 text-zinc-700 mb-4" />
              <h3 className="text-xl font-bold text-white mb-1">Nenhum resultado encontrado</h3>
              <p className="text-zinc-500 max-w-sm">
                Não encontramos nenhum jogo correspondente a "{search}". <br />Tente usar termos mais genéricos ou verifique a grafia.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
