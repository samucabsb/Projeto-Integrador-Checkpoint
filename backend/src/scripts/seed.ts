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
  {
    name: 'The Witcher 3: Wild Hunt',
    description: 'Um RPG de mundo aberto premiado onde você joga como Geralt de Rívia, um caçador de monstros profissional. Explore um vasto continente mergulhado em guerra, tome decisões que alteram a narrativa e enfrente criaturas lendárias nesta obra-prima da CD Projekt Red.',
    genre: 'RPG',
    release_date: '2015-05-19',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1wyy.png'
  },
  {
    name: 'Red Dead Redemption 2',
    description: 'Uma épica história de fora-da-lei Arthur Morgan na América de 1899. Com um mundo aberto absurdamente detalhado, a Rockstar Games criou uma experiência imersiva que combina narrativa cinematográfica, exploração e ação no velho oeste americano.',
    genre: 'Ação/Aventura',
    release_date: '2018-10-26',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1q1f.png'
  },
  {
    name: 'Elden Ring',
    description: 'Action RPG desenvolvido pela FromSoftware em colaboração com George R.R. Martin. Explore as Terras Intermédias, um vasto mundo sombrio de fantasia repleto de perigos, masmorras colossais e chefes brutais. O maior e mais ambicioso jogo de Hidetaka Miyazaki.',
    genre: 'Action RPG',
    release_date: '2022-02-25',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.png'
  },
  {
    name: 'Hollow Knight',
    description: 'Um metroidvania desafiador ambientado no vasto reino subterrâneo de Hallownest. Explore cavernas interconectadas, lute contra insetos corrompidos e descubra segredos antigos nesta joia indie da Team Cherry, aclamada por seu design de níveis e atmosfera.',
    genre: 'Metroidvania',
    release_date: '2017-02-24',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1pwh.png'
  },
  {
    name: 'God of War',
    description: 'Kratos deixa a mitologia grega para trás e embarca numa jornada emocional ao lado de seu filho Atreus pelas terras da mitologia nórdica. Uma reinvenção magistral da franquia pela Santa Monica Studio com combate visceral e narrativa profunda.',
    genre: 'Ação/Aventura',
    release_date: '2018-04-20',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1tmu.png'
  },
  {
    name: 'Cyberpunk 2077',
    description: 'RPG de ação em mundo aberto ambientado em Night City, uma megalópole futurista obcecada por poder, glamour e modificação corporal. Assuma o papel de V, um mercenário fora-da-lei em busca de um implante único que é a chave para a imortalidade.',
    genre: 'RPG',
    release_date: '2020-12-10',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2mvt.png'
  },
  {
    name: 'Minecraft',
    description: 'O fenômeno sandbox que mudou a indústria dos games. Construa, explore e sobreviva em mundos gerados proceduralmente feitos de blocos. Com liberdade criativa praticamente infinita, Minecraft continua sendo um dos jogos mais jogados e influentes de todos os tempos.',
    genre: 'Sandbox',
    release_date: '2011-11-18',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co49x5.png'
  },
  {
    name: 'Grand Theft Auto V',
    description: 'Acompanhe três protagonistas distintos — Michael, Trevor e Franklin — em Los Santos, uma vasta metrópole fictícia no sul da Califórnia. Com um mundo aberto extraordinariamente detalhado e o modo online mais lucrativo da história dos games.',
    genre: 'Ação/Aventura',
    release_date: '2013-09-17',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2ssd.png'
  },
  {
    name: "Baldur's Gate 3",
    description: 'RPG épico baseado nas regras de Dungeons & Dragons 5ª edição. Reúna seu grupo, lance os dados e embarque numa aventura épica nos Reinos Esquecidos. A Larian Studios criou um dos RPGs mais completos e aclamados de todos os tempos.',
    genre: 'RPG',
    release_date: '2023-08-03',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.png'
  },
  {
    name: 'Bloodborne',
    description: 'Action RPG sombrio da FromSoftware ambientado na cidade gótica de Yharnam, assolada por uma praga misteriosa. Com combate agressivo e rápido, design artístico de horror cósmico lovecraftiano e um dos melhores level designs da história dos jogos.',
    genre: 'Action RPG',
    release_date: '2015-03-24',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1tni.png'
  },
  {
    name: 'Persona 5 Royal',
    description: 'JRPG estiloso da Atlus onde você alterna entre a vida de estudante colegial em Tóquio e as incursões em palácios cognitivos como ladrão fantasma. Com sistema de social links, combate por turnos refinado e uma trilha sonora jazz-acid inesquecível.',
    genre: 'JRPG',
    release_date: '2019-10-31',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1trn.png'
  },
  {
    name: 'Super Mario Odyssey',
    description: 'Mario embarca numa aventura global ao lado de Cappy, um chapéu mágico que permite capturar e controlar inimigos e objetos. Com level design criativo, mundos vibrantes e controles precisos, é uma das maiores obras-primas de plataforma da Nintendo.',
    genre: 'Plataforma',
    release_date: '2017-10-27',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1mxf.png'
  },
  {
    name: 'The Legend of Zelda: Tears of the Kingdom',
    description: 'A sequência de Breath of the Wild expande Hyrule com ilhas celestiais e um sistema de construção revolucionário. Use a habilidade Ultrahand para criar veículos, armas e soluções criativas em um dos mundos abertos mais inventivos já feitos.',
    genre: 'Ação/Aventura',
    release_date: '2023-05-12',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co5vqa.png'
  },
  {
    name: 'Sekiro: Shadows Die Twice',
    description: 'Action-adventure da FromSoftware ambientado no Japão feudal. Jogue como o Lobo, um shinobi em busca de vingança. Com sistema de combate baseado em postura e deflexão, movimentação vertical com gancho e chefes memoráveis. Vencedor do GOTY 2019.',
    genre: 'Ação/Aventura',
    release_date: '2019-03-22',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1wz4.png'
  },
  {
    name: 'Stardew Valley',
    description: 'Simulação de fazenda criada por ConcernedApe. Herde uma fazenda abandonada, cultive plantações, crie animais, explore minas, pesque e construa relacionamentos com os moradores da cidade. Um dos jogos indie mais amados e relaxantes de todos os tempos.',
    genre: 'Simulação',
    release_date: '2016-02-26',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1x7d.png'
  },
  {
    name: 'Hades',
    description: 'Roguelike aclamado pela Supergiant Games onde você joga como Zagreus, filho de Hades, tentando escapar do submundo grego. Com combate rápido, narrativa que se desenvolve a cada run e arte deslumbrante. Primeiro jogo a vencer o Hugo Award.',
    genre: 'Roguelike',
    release_date: '2020-09-17',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co39vc.png'
  },
  {
    name: 'Disco Elysium',
    description: 'RPG revolucionário da ZA/UM onde não há combate convencional — tudo se resolve através de diálogo e checks de habilidade. Investigue um assassinato como um detetive amnésico em Revachol, com uma das melhores escritas já vistas em um videogame.',
    genre: 'RPG',
    release_date: '2019-10-15',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1syk.png'
  },
  {
    name: 'Mass Effect Legendary Edition',
    description: 'A trilogia completa remasterizada da BioWare. Comande a Normandy como Comandante Shepard em uma épica space opera que abrange três jogos. Suas escolhas moldam a galáxia em uma das franquias de RPG mais impactantes da história.',
    genre: 'RPG',
    release_date: '2021-05-14',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2zr3.png'
  },
  {
    name: 'Portal 2',
    description: 'O aclamado puzzle de primeira pessoa da Valve. Use a Portal Gun para resolver quebra-cabeças cada vez mais complexos em instalações da Aperture Science, guiado pela IA sarcástica GLaDOS. Combina humor brilhante com level design genial.',
    genre: 'Puzzle',
    release_date: '2011-04-18',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rs4.png'
  },
  {
    name: 'Half-Life 2',
    description: 'O épico FPS da Valve que redefiniu o gênero. Como Gordon Freeman, enfrente o regime alien Combine com a icônica Gravity Gun em City 17. Revolucionário na física, narrativa ambiental e design de níveis. Um marco incontestável dos videogames.',
    genre: 'FPS',
    release_date: '2004-11-16',
    image_url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1rmf.png'
  },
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
    console.log('🎮 Criando 20 jogos com descrições...');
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
    await reviewService.createReview(u1.id, { game_id: games[0].id, rating: 5, comment: 'Obra prima absoluta! A narrativa, o mundo aberto e as quests secundárias são incomparáveis.' });
    await reviewService.createReview(u2.id, { game_id: games[2].id, rating: 5, comment: 'Difícil mas recompensador. Game of the decade. O mundo aberto melhor que From já fez.' });
    await reviewService.createReview(u3.id, { game_id: games[14].id, rating: 4, comment: 'Muito relaxante e viciante. Perfeito para jogar depois de um dia cansativo.' });
    await reviewService.createReview(u1.id, { game_id: games[5].id, rating: 4, comment: 'Odiado no lançamento mas muito bom hoje em dia. Night City é incrível.' });
    await reviewService.createReview(u2.id, { game_id: games[8].id, rating: 5, comment: 'O melhor RPG de todos os tempos. A liberdade de escolhas é absurda.' });
    await reviewService.createReview(u3.id, { game_id: games[15].id, rating: 5, comment: 'Gameplay perfeito, história envolvente e arte deslumbrante. Supergiant se superou.' });
    await reviewService.createReview(admin.id, { game_id: games[3].id, rating: 5, comment: 'Metroidvania definitivo. Atmosfera única e boss fights memoráveis.' });

    console.log('⏳ Aguardando filas do BullMQ processarem o Feed...');

    console.log('✅ Seed finalizado com sucesso!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erro durante o Seed:', err);
    process.exit(1);
  }
}

seed();
