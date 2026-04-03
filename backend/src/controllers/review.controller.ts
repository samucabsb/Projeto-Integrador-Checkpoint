import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/review.service';
import { createReviewSchema, updateReviewSchema, paginationSchema } from '../schemas/review.schema';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppError } from '../utils/errors';

export class ReviewController {
  private reviewService: ReviewService;

  constructor() {
    this.reviewService = new ReviewService();
  }

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit, offset } = paginationSchema.parse(req.query);
      const reviews = await this.reviewService.getAll(limit, offset);

      res.status(200).json({
        data: reviews,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getByGameId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const game_id = parseInt(req.params.id, 10);
      if (isNaN(game_id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const { limit, offset } = paginationSchema.parse(req.query);
      const reviews = await this.reviewService.getByGameId(game_id, limit, offset);

      res.status(200).json({
        data: reviews,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getByUserId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user_id = parseInt(req.params.id, 10);
      if (isNaN(user_id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const { limit, offset } = paginationSchema.parse(req.query);
      const reviews = await this.reviewService.getByUserId(user_id, limit, offset);

      res.status(200).json({
        data: reviews,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);

      const data = createReviewSchema.parse(req.body);
      const review = await this.reviewService.createReview(req.user.id, data);

      res.status(201).json({
        data: review,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const data = updateReviewSchema.parse(req.body);
      const review = await this.reviewService.updateReview(req.user.id, id, data);

      res.status(200).json({
        data: review,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const result = await this.reviewService.deleteReview(req.user.id, id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  like = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const result = await this.reviewService.likeReview(req.user.id, id);
      res.status(200).json({ data: result, error: null });
    } catch (err) {
      next(err);
    }
  };

  unlike = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const result = await this.reviewService.unlikeReview(req.user.id, id);
      res.status(200).json({ data: result, error: null });
    } catch (err) {
      next(err);
    }
  };
}
