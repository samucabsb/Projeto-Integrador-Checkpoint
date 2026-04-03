import { Worker } from 'bullmq';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { FeedRepository } from '../repositories/feed.repository';
import { FollowRepository } from '../repositories/follow.repository';

const connection = {
  host: new URL(env.REDIS_URL).hostname,
  port: parseInt(new URL(env.REDIS_URL).port || '6379', 10),
};

const feedRepo = new FeedRepository();
const followRepo = new FollowRepository();

export const feedWorker = new Worker('feed-queue', async (job) => {
  try {
    const { actor_id, type, reference_id } = job.data;

    logger.info(`[WORKER] Processando fan-out: ${type} originado por ${actor_id}`);

    // Buscar todos os seguidores do actor_id
    const followers = await followRepo.getFollowers(actor_id);

    // Montar payload em batch, inclui os seguidores E o próprio actor
    const feedBatch = followers.map(follower => ({
      user_id: follower.id, // quem recebe no feed
      actor_id: actor_id,
      type: type,
      reference_id: reference_id,
    }));

    // Inserir para o próprio autor para que apareça em seu "Meu Feed"
    feedBatch.push({
      user_id: actor_id,
      actor_id: actor_id,
      type: type,
      reference_id: reference_id,
    });

    // Inserção pesada movida pro processamento assíncrono (BullMQ)
    await feedRepo.createFeeds(feedBatch);

    logger.info(`[WORKER] Fan-out de ${type} distribuído para ${feedBatch.length} feed(s) (incluindo o próprio actor).`);
  } catch (error) {
    logger.error(error, `[WORKER] Erro on job ${job?.id}`);
    throw error;
  }
}, { connection });

feedWorker.on('failed', (job, err) => {
  logger.error(err, `[WORKER] Job ${job?.id} falhou`);
});
