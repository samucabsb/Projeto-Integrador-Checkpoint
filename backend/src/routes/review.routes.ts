import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

export const reviewRouter = Router();
const reviewController = new ReviewController();

reviewRouter.get('/', authenticateToken, reviewController.getAll);
reviewRouter.get('/game/:id', authenticateToken, reviewController.getByGameId);

reviewRouter.post('/', authenticateToken, reviewController.create);
reviewRouter.put('/:id', authenticateToken, reviewController.update);
reviewRouter.delete('/:id', authenticateToken, reviewController.delete);
