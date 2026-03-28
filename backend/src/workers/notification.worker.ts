import { Worker } from 'bullmq';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { db } from '../config/db';

const connection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379', 10),
};

export const notificationWorker = new Worker('notification-queue', async (job) => {
  const { user_id, type, reference_id } = job.data;
  
  logger.info(`[NOTIF_WORKER] Criando notificação '${type}' para user_id: ${user_id}`);

  // Grava notificação no banco de forma assíncrona
  await db.insertInto('notification')
    .values({
      user_id,
      type,
      reference_id,
      read: false,
    })
    .executeTakeFirst();
  
}, { connection });

notificationWorker.on('failed', (job, err) => {
  logger.error(`[NOTIF_WORKER] Job ${job?.id} falhou:`, err);
});
