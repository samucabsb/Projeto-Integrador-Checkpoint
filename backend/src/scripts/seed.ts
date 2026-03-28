import { db } from '../config/db';
import { AuthService } from '../services/auth.service';
import { GameService } from '../services/game.service';
import { ReviewService } from '../services/review.service';
import { FollowService } from '../services/follow.service';
import { feedQueue } from '../config/bullmq';
import { redis } from '../config/redis';

const authService = new AuthService();
const gameService = new GameService();
const reviewService = new ReviewService();
const followService = new FollowService();

const REALISTIC_GAMES = [
  { name: 'The Witcher 3: Wild Hunt', genre: 'RPG', release_date: '2015-05-19', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1wyy.png' },
  { name: 'Red Dead Redemption 2', genre: 'Ação/Aventura', release_date: '2018-10-26', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1q1f.png' },
  { name: 'Elden Ring', genre: 'Action RPG', release_date: '2022-02-25', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.png' },
  { name: 'Hollow Knight', genre: 'Metroidvania', release_date: '2017-02-24', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1pwh.png' },
  { name: 'God of War', genre: 'Ação/Aventura', release_date: '2018-04-20', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1tmu.png' },
  { name: 'Cyberpunk 2077', genre: 'RPG', release_date: '2020-12-10', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2mvt.png' },
  { name: 'Minecraft', genre: 'Sandbox', release_date: '2011-11-18', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co49x5.png' },
  { name: 'Grand Theft Auto V', genre: 'Ação/Aventura', release_date: '2013-09-17', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2ssd.png' },
  { name: 'Baldur\'s Gate 3', genre: 'RPG', release_date: '2023-08-03', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.png' },
  { name: 'Bloodborne', genre: 'Action RPG', release_date: '2015-03-24', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1tni.png' },
  { name: 'Persona 5 Royal', genre: 'JRPG', release_date: '2019-10-31', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1trn.png' },
  { name: 'Super Mario Odyssey', genre: 'Plataforma', release_date: '2017-10-27', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1mxf.png' },
  { name: 'The Legend of Zelda: Tears of the Kingdom', genre: 'Ação/Aventura', release_date: '2023-05-12', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co5vqa.png' },
  { name: 'Sekiro: Shadows Die Twice', genre: 'Ação/Aventura', release_date: '2019-03-22', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1wz4.png' },
  { name: 'Stardew Valley', genre: 'Simulação', release_date: '2016-02-26', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1x7d.png' },
  { name: 'Hades', genre: 'Roguelike', release_date: '2020-09-17', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co39vc.png' },
  { name: 'Disco Elysium', genre: 'RPG', release_date: '2019-10-15', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1syk.png' },
  { name: 'Mass Effect Legendary Edition', genre: 'RPG', release_date: '2021-05-14', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2zr3.png' },
  { name: 'Portal 2', genre: 'Puzzle', release_date: '2011-04-18', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rs4.png' },
  { name: 'Half-Life 2', genre: 'FPS', release_date: '2004-11-16', image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rmf.png' },
];

async function seed() {
  try {
    console.log('🌱 Inicializando Seed do Banco de Dados...');

    // 1. Limpar banco de dados existente
    console.log('🧹 Limpando dados antigos...');
    await db.deleteFrom('feed').execute();
    await db.deleteFrom('notification').execute();
    await db.deleteFrom('follow').execute();
    await db.deleteFrom('list_games').execute();
    await db.deleteFrom('list').execute();
    await db.deleteFrom('review').execute();
    await db.deleteFrom('game').execute();
    await db.deleteFrom('user').execute();

    // 2. Criar Usuários
    console.log('👤 Criando usuários...');
    const admin = await authService.register({ username: 'admin', email: 'admin@checkpoint.com', password: 'admin123' });
    const u1 = await authService.register({ username: 'samuel_gamer', email: 'samuel@checkpoint.com', password: 'password123' });
    const u2 = await authService.register({ username: 'rpg_master', email: 'rpg@checkpoint.com', password: 'password123' });
    const u3 = await authService.register({ username: 'indie_lover', email: 'indie@checkpoint.com', password: 'password123' });

    // Promover admin
    await db.updateTable('user').set({ role: 'admin' }).where('id', '=', admin.id).execute();

    // 3. Criar Jogos
    console.log('🎮 Criando 20 jogos...');
    const games = [];
    for (const data of REALISTIC_GAMES) {
      const g = await gameService.createGame(data);
      games.push(g);
    }

    // 4. Criar conexões sociais e Feed de Follow
    console.log('🤝 Criando seguidores e fluxo social...');
    await followService.followUser(u1.id, u2.id); 
    await followService.followUser(u1.id, u3.id);
    await followService.followUser(u2.id, admin.id);
    await followService.followUser(u3.id, u1.id);
    await followService.followUser(admin.id, u1.id);

    // 5. Criar Reviews para alimentar o Feed via fila (BullMQ)
    console.log('⭐ Criando reviews e eventos do Feed...');
    // samuel_gamer revisa the witcher
    await reviewService.createReview(u1.id, { game_id: games[0].id, rating: 5, comment: 'Obra prima absoluta!' });
    // rpg_master revisa elden ring
    await reviewService.createReview(u2.id, { game_id: games[2].id, rating: 5, comment: 'Difícil mas recompensador. Game of the decade.' });
    // indie_lover revisa stardew valley
    await reviewService.createReview(u3.id, { game_id: games[14].id, rating: 4, comment: 'Muito relaxante e viciante.' });
    // samuel_gamer revisa cyberpunk
    await reviewService.createReview(u1.id, { game_id: games[5].id, rating: 4, comment: 'Odiado no lançamento mas muito bom hoje em dia.' });

    console.log('⏳ Aguardando filas do BullMQ processarem o Feed...');
    // Aguardar alguns segundos para a fila processar (o worker deve estar rodando em npm run dev)
    // Mesmo se o worker n estiver rodando, ele enfileirou e processará dps.

    console.log('✅ Seed finalizado com sucesso!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erro durante o Seed:', err);
    process.exit(1);
  }
}

seed();
