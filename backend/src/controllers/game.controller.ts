import { Request, Response, NextFunction } from 'express';
import { GameService } from '../services/game.service';
import { createGameSchema, updateGameSchema, paginationSchema } from '../schemas/game.schema';

export class GameController {
  private gameService: GameService;

  constructor() {
    this.gameService = new GameService();
  }

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit, offset, search } = paginationSchema.parse(req.query);
      const games = await this.gameService.getAllGames(limit, offset, search);

      res.status(200).json({
        data: games,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getTopGames = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const games = await this.gameService.getTopGames();

      res.status(200).json({
        data: games,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const game = await this.gameService.getGameById(id);

      res.status(200).json({
        data: game,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createGameSchema.parse(req.body);
      const newGame = await this.gameService.createGame(data);

      res.status(201).json({
        data: newGame,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const data = updateGameSchema.parse(req.body);
      const updatedGame = await this.gameService.updateGame(id, data);

      res.status(200).json({
        data: updatedGame,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const result = await this.gameService.deleteGame(id);

      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
}
