import { Redis } from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redis.on('connect', () => {
  logger.info('🟢 Conectado ao Redis com sucesso!');
});

redis.on('error', (err) => {
  logger.error('🔴 Erro na conexão com o Redis:', err);
});
