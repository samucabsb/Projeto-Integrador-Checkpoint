import { Request, Response, NextFunction } from 'express';
import { FollowService } from '../services/follow.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppError } from '../utils/errors';
import { z } from 'zod';

export class FollowController {
  private followService: FollowService;

  constructor() {
    this.followService = new FollowService();
  }

  follow = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const targetIdSchema = z.object({ id: z.number().int().positive() });
      const { id } = targetIdSchema.parse({ id: parseInt(req.body.following_id, 10) });

      const result = await this.followService.followUser(req.user.id, id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  unfollow = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const targetIdSchema = z.object({ id: z.number().int().positive() });
      const { id } = targetIdSchema.parse({ id: parseInt(req.params.following_id, 10) });

      const result = await this.followService.unfollowUser(req.user.id, id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getFollowers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.user_id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const data = await this.followService.getFollowers(id);
      
      res.status(200).json({
        data,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getFollowing = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.user_id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const data = await this.followService.getFollowing(id);
      
      res.status(200).json({
        data,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
}
