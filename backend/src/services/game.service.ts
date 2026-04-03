import { GameRepository } from '../repositories/game.repository';
import { CreateGameInput, UpdateGameInput } from '../schemas/game.schema';
import { AppError } from '../utils/errors';

export class GameService {
  private gameRepo: GameRepository;

  constructor() {
    this.gameRepo = new GameRepository();
  }

  async getAllGames(limit: number, offset: number, search?: string) {
    return await this.gameRepo.findAll(limit, offset, search);
  }

  async getTopGames() {
    return await this.gameRepo.getTopGames(15);
  }

  async getGameById(id: number) {
    const game = await this.gameRepo.findById(id);
    if (!game) {
      throw new AppError('Jogo não encontrado', 'NOT_FOUND', 404);
    }
    return game;
  }

  async createGame(data: CreateGameInput) {
    const release_date = data.release_date ? new Date(data.release_date) : null;
    
    return await this.gameRepo.create({
      name: data.name,
      description: data.description ?? null,
      genre: data.genre ?? null,
      image_url: data.image_url ?? null,
      release_date,
    });
  }

  async updateGame(id: number, data: UpdateGameInput) {
    await this.getGameById(id); // Valida se existe antes

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.genre !== undefined) updateData.genre = data.genre;
    if (data.image_url !== undefined) updateData.image_url = data.image_url;
    if (data.release_date !== undefined) updateData.release_date = data.release_date ? new Date(data.release_date) : null;

    if (Object.keys(updateData).length === 0) {
      throw new AppError('Forneça os campos para atualizar', 'BAD_REQUEST', 400);
    }

    return await this.gameRepo.update(id, updateData);
  }

  async deleteGame(id: number) {
    await this.getGameById(id);
    const success = await this.gameRepo.delete(id);
    if (!success) {
      throw new AppError('Falha ao excluir jogo', 'INTERNAL_SERVER_ERROR', 500);
    }
    return { success: true };
  }
}
