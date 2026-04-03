import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '../../lib/api';
import { Loader2, Trophy, Star, Gamepad2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopGame {
  id: number;
  name: string;
  image_url: string;
  rating_avg: string | number;
}

export default function Ranking() {
  const { data: topGames, isLoading } = useQuery({
    queryKey: ['top-games'],
    queryFn: async () => {
      const res = await api.get('/games/top');
      return res.data.data as TopGame[];
    }
  });

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8 text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-2 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
          <Trophy className="w-8 h-8 text-primary drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
        </div>
        <h1 className="font-heading text-4xl font-black tracking-tight text-white flex items-center justify-center gap-3">
          Top 15 Jogos
        </h1>
        <p className="text-zinc-400 max-w-xl mx-auto">
          Os títulos mais bem avaliados pela comunidade Checkpoint.
          Deixe suas análises e influencie nos resultados!
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-24">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : topGames?.length === 0 ? (
        <div className="text-center p-12 glass rounded-2xl">
          <Trophy className="w-12 h-12 text-zinc-600 mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-medium text-white mb-2">Nenhum ranking disponível</h3>
          <p className="text-zinc-400">
            Ainda não há avaliações suficientes para exibir os melhores jogos.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {topGames?.map((game, index) => {
            const ratingNumber = Number(game.rating_avg);
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link to={`/games/${game.id}`} className="block group">
                  <div className="glass-panel p-4 rounded-xl flex items-center gap-6 glass-hover relative overflow-hidden transition-all duration-300">
                    
                    {/* Position number */}
                    <div className={`w-12 text-center font-heading font-black italic text-4xl shrink-0 ${index === 0 ? 'text-primary drop-shadow-[0_0_10px_rgba(34,197,94,0.5)]' : index === 1 ? 'text-zinc-300' : index === 2 ? 'text-secondary drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'text-zinc-600'}`}>
                      #{index + 1}
                    </div>

                  {/* Cover image */}
                  <div className="w-16 h-24 rounded-lg bg-zinc-800 overflow-hidden shrink-0 shadow-md">
                    {game.image_url ? (
                      <img src={game.image_url} alt={game.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Gamepad2 className="w-8 h-8 text-zinc-600" />
                      </div>
                    )}
                  </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading text-2xl font-bold text-white mb-2 group-hover:text-primary transition-colors truncate">{game.name}</h3>
                      <div className="flex items-center gap-1.5 text-primary font-bold bg-primary/10 w-fit px-3 py-1 rounded-full text-sm">
                        <Star className="w-4 h-4 fill-primary" />
                        {ratingNumber ? ratingNumber.toFixed(1) : 'S/N'}
                      </div>
                    </div>

                    {/* Accent design for top 3 */}
                    {index < 3 && (
                      <div className={`absolute top-0 right-0 w-32 h-full opacity-10 bg-gradient-to-l to-transparent pointer-events-none ${index === 0 ? 'from-primary' : index === 1 ? 'from-zinc-100' : 'from-secondary'}`}></div>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
