import { Queue } from 'bullmq';
import { env } from './env';

// Usa os mesmos dados do redis definido em config/redis.ts, ou apenas passa connection
const connection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379', 10),
};

const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 1000,
  },
  removeOnComplete: true,
  removeOnFail: false, // Mantém na fila para auditoria
};

export const feedQueue = new Queue('feed-queue', { connection, defaultJobOptions });
export const notificationQueue = new Queue('notification-queue', { connection, defaultJobOptions });
