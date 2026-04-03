import { Request, Response, NextFunction } from 'express';
import { ListService } from '../services/list.service';
import { createListSchema, updateListSchema, paginationSchema, addGameToListSchema } from '../schemas/list.schema';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppError } from '../utils/errors';

export class ListController {
  private listService: ListService;

  constructor() {
    this.listService = new ListService();
  }

  getByUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user_id = parseInt(req.params.id, 10);
      if (isNaN(user_id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const { limit, offset } = paginationSchema.parse(req.query);
      const lists = await this.listService.getListsByUserId(user_id, limit, offset);

      res.status(200).json({
        data: lists,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getListById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const list = await this.listService.getListDetails(id);
      res.status(200).json({
        data: list,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);

      const data = createListSchema.parse(req.body);
      const list = await this.listService.createList(req.user.id, data);

      res.status(201).json({
        data: list,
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

      const data = updateListSchema.parse(req.body);
      const list = await this.listService.updateList(req.user.id, id, data);

      res.status(200).json({
        data: list,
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

      const result = await this.listService.deleteList(req.user.id, id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  addGame = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) throw new AppError('ID de lista inválido', 'BAD_REQUEST', 400);

      const { game_id } = addGameToListSchema.parse(req.body);

      const result = await this.listService.addGameToList(req.user.id, id, game_id);

      res.status(201).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  removeGame = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const list_id = parseInt(req.params.id, 10);
      const game_id = parseInt(req.params.game_id, 10);
      if (isNaN(list_id) || isNaN(game_id)) throw new AppError('ID inválido', 'BAD_REQUEST', 400);

      const result = await this.listService.removeGameFromList(req.user.id, list_id, game_id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
}
