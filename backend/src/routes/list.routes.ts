import { Router } from 'express';
import { ListController } from '../controllers/list.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

export const listRouter = Router();
const listController = new ListController();

listRouter.get('/user/:id', authenticateToken, listController.getByUser);
listRouter.get('/:id', authenticateToken, listController.getListById);

listRouter.post('/', authenticateToken, listController.create);
listRouter.put('/:id', authenticateToken, listController.update);
listRouter.delete('/:id', authenticateToken, listController.delete);

// M:N operations
listRouter.post('/:id/jogos', authenticateToken, listController.addGame);
listRouter.delete('/:id/jogos/:game_id', authenticateToken, listController.removeGame);
