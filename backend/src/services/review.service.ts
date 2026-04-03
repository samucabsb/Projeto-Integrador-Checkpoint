import { ReviewRepository } from '../repositories/review.repository';
import { GameRepository } from '../repositories/game.repository';
import { feedQueue, notificationQueue } from '../config/bullmq';
import { CreateReviewInput, UpdateReviewInput } from '../schemas/review.schema';
import { AppError } from '../utils/errors';

export class ReviewService {
  private reviewRepo: ReviewRepository;
  private gameRepo: GameRepository;

  constructor() {
    this.reviewRepo = new ReviewRepository();
    this.gameRepo = new GameRepository();
  }

  async getAll(limit: number, offset: number) {
    return await this.reviewRepo.findAll(limit, offset);
  }

  async getByGameId(gameId: number, limit: number, offset: number) {
    const game = await this.gameRepo.findById(gameId);
    if (!game) {
      throw new AppError('Jogo não encontrado', 'NOT_FOUND', 404);
    }
    return await this.reviewRepo.findByGameId(gameId, limit, offset);
  }

  async getByUserId(userId: number, limit: number, offset: number) {
    return await this.reviewRepo.findByUserId(userId, limit, offset);
  }

  async createReview(userId: number, data: CreateReviewInput) {
    const game = await this.gameRepo.findById(data.game_id);
    if (!game) {
      throw new AppError('Jogo não encontrado', 'NOT_FOUND', 404);
    }

    const review = await this.reviewRepo.create({
      user_id: userId,
      game_id: data.game_id,
      rating: data.rating,
      comment: data.comment ?? null,
    });

    // Enviar evento de Feed assíncrono pro worker processar fan-out com jobId para garantir idempotência (sem duplicação)
    await feedQueue.add('new-review', {
      actor_id: userId,
      type: 'review',
      reference_id: review.id,
    }, { jobId: `review-${review.id}` });

    return review;
  }

  async updateReview(userId: number, reviewId: number, data: UpdateReviewInput) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new AppError('Avaliação não encontrada', 'NOT_FOUND', 404);
    }

    // Regra: Usuário não pode deletar/editar conteúdo de outros
    if (review.user_id !== userId) {
      throw new AppError('Ação não autorizada', 'FORBIDDEN', 403);
    }

    const updateData: any = {};
    if (data.rating !== undefined) updateData.rating = data.rating;
    if (data.comment !== undefined) updateData.comment = data.comment;

    if (Object.keys(updateData).length === 0) {
      throw new AppError('Forneça os campos para atualizar', 'BAD_REQUEST', 400);
    }

    return await this.reviewRepo.update(reviewId, updateData);
  }

  async deleteReview(userId: number, reviewId: number) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new AppError('Avaliação não encontrada', 'NOT_FOUND', 404);
    }

    // Regra: Usuário não pode deletar/editar conteúdo de outros
    if (review.user_id !== userId) {
      throw new AppError('Ação não autorizada', 'FORBIDDEN', 403);
    }

    const success = await this.reviewRepo.delete(reviewId);
    if (!success) {
      throw new AppError('Falha ao excluir avaliação', 'INTERNAL_SERVER_ERROR', 500);
    }

    return { success: true };
  }

  async likeReview(userId: number, reviewId: number) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) throw new AppError('Avaliação não encontrada', 'NOT_FOUND', 404);

    try {
      await this.reviewRepo.likeReview(userId, reviewId);
      
      // Notificar o autor da avaliação
      if (review.user_id !== userId) {
        await notificationQueue.add('review-like', {
          user_id: review.user_id,
          type: 'like',
          reference_id: reviewId,
        }, { jobId: `notif-like-${userId}-${reviewId}` });
      }

      return { success: true };
    } catch (err: any) {
      if (err.code === '23505') return { success: true }; // Already liked
      throw err;
    }
  }

  async unlikeReview(userId: number, reviewId: number) {
    await this.reviewRepo.unlikeReview(userId, reviewId);
    return { success: true };
  }
}
