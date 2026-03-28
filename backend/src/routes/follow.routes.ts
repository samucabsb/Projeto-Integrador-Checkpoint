import { Router } from 'express';
import { FollowController } from '../controllers/follow.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

export const followRouter = Router();
const followController = new FollowController();

followRouter.post('/', authenticateToken, followController.follow);
followRouter.delete('/:following_id', authenticateToken, followController.unfollow);

followRouter.get('/:user_id/followers', followController.getFollowers);
followRouter.get('/:user_id/following', followController.getFollowing);
