import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Gamepad2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Game {
  id: number;
  name: string;
  genre: string | null;
  release_date: string | null;
  image_url: string | null;
}

export default function GameList() {
  const { data: games, isLoading } = useQuery({
    queryKey: ['games'],
    queryFn: async () => {
      const res = await api.get('/games');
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

      {isLoading && (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {games?.map((game) => (
          <Link key={game.id} to={`/games/${game.id}`} className="group relative rounded-xl overflow-hidden glass border-white/5 shadow-xl transition hover:border-primary/50 hover:shadow-primary/20">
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
        ))}
      </div>
      {games?.length === 0 && (
        <div className="text-center p-12 text-zinc-500">
          Nenhum jogo cadastrado pelos administradores ainda.
        </div>
      )}
    </div>
  );
}
