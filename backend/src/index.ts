import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { logger } from './utils/logger';
import { errorHandler } from './middlewares/errorHandler.middleware';
import { authRouter } from './routes/auth.routes';
import { gameRouter } from './routes/game.routes';
import { reviewRouter } from './routes/review.routes';
import { listRouter } from './routes/list.routes';
import { followRouter } from './routes/follow.routes';
import { feedRouter } from './routes/feed.routes';
import { notificationRouter } from './routes/notification.routes';
import { limiter } from './middlewares/rateLimiter.middleware';
import { uploadRouter } from './routes/upload.routes';
import path from 'path';
import './workers/feed.worker';
import './workers/notification.worker';

// Valida variáveis de ambiente (crash early if missing)
env;

const app = express();

app.use(cors({
  origin: '*',
  credentials: true,
}));

app.use(express.json());
app.use(limiter);

// Rotas Base
app.use('/auth', authRouter);
app.use('/games', gameRouter);
app.use('/reviews', reviewRouter);
app.use('/lists', listRouter);
app.use('/follows', followRouter);
app.use('/feed', feedRouter);
app.use('/notifications', notificationRouter);
app.use('/upload', uploadRouter);
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// 404
app.use((req, res) => {
  res.status(404).json({
    data: null,
    error: { message: 'Rota não encontrada', code: 'NOT_FOUND' },
  });
});

// Middleware Global de Erros
app.use(errorHandler);

const PORT = env.PORT || 3333;
app.listen(PORT, () => {
  logger.info(`🚀 Servidor rodando na porta ${PORT}`);
});
