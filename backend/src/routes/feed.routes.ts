import { Router } from 'express';
import { FeedController } from '../controllers/feed.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

export const feedRouter = Router();
const feedController = new FeedController();

feedRouter.get('/', authenticateToken, feedController.getFeed);
