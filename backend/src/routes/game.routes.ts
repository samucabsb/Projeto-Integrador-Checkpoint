import { Router } from 'express';
import { GameController } from '../controllers/game.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/admin.middleware';

export const gameRouter = Router();
const gameController = new GameController();

// Abertos / leitura (requer login para algumas ações, mas listagem de jogos na main route geral não precisa ser fechada total, porém a regra pode pedir)
// Assume-se que requer token para TUDO (exceto auth), conforme Requisitos: "Algumas rotas exigem permissões de administrador."
gameRouter.get('/', authenticateToken, gameController.getAll);
gameRouter.get('/top', authenticateToken, gameController.getTopGames);
gameRouter.get('/:id', authenticateToken, gameController.getById);

// Rotas de Admin
gameRouter.post('/', authenticateToken, requireAdmin, gameController.create);
gameRouter.put('/:id', authenticateToken, requireAdmin, gameController.update);
gameRouter.delete('/:id', authenticateToken, requireAdmin, gameController.delete);
