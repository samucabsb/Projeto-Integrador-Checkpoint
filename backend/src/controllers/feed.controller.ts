import { Request, Response, NextFunction } from 'express';
import { FeedService } from '../services/feed.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppError } from '../utils/errors';
import { z } from 'zod';

export class FeedController {
  private feedService: FeedService;

  constructor() {
    this.feedService = new FeedService();
  }

  getFeed = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);

      const querySchema = z.object({
        limit: z.coerce.number().min(1).max(100).default(20),
        offset: z.coerce.number().min(0).default(0),
      });

      const { limit, offset } = querySchema.parse(req.query);

      const feed = await this.feedService.getFeed(req.user.id, limit, offset);

      res.status(200).json({
        data: feed,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getUserActivity = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actorId = parseInt(req.params.id, 10);
      const querySchema = z.object({
        limit: z.coerce.number().min(1).max(100).default(20),
        offset: z.coerce.number().min(0).default(0),
      });

      const { limit, offset } = querySchema.parse(req.query);

      const activity = await this.feedService.getUserActivity(actorId, limit, offset);

      res.status(200).json({
        data: activity,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
}
