import { ListRepository } from '../repositories/list.repository';
import { GameRepository } from '../repositories/game.repository';
import { CreateListInput, UpdateListInput } from '../schemas/list.schema';
import { AppError } from '../utils/errors';

export class ListService {
  private listRepo: ListRepository;
  private gameRepo: GameRepository;

  constructor() {
    this.listRepo = new ListRepository();
    this.gameRepo = new GameRepository();
  }

  async getListsByUserId(userId: number, limit: number, offset: number) {
    return await this.listRepo.findByUserId(userId, limit, offset);
  }

  async getListDetails(listId: number) {
    const list = await this.listRepo.getListDetails(listId);
    if (!list) throw new AppError('Lista não encontrada', 'NOT_FOUND', 404);
    return list;
  }

  async createList(userId: number, data: CreateListInput) {
    const list = await this.listRepo.create({
      user_id: userId,
      name: data.name,
    });

    // Se passou jogos de cara
    if (data.game_ids && data.game_ids.length > 0) {
      for (const gameId of data.game_ids) {
        // Valida se jogo existe
        const game = await this.gameRepo.findById(gameId);
        if (game) {
          await this.listRepo.addGame(list.id, game.id);
        }
      }
    }

    return { ...list, game_ids: data.game_ids || [] };
  }

  async updateList(userId: number, listId: number, data: UpdateListInput) {
    const list = await this.listRepo.findById(listId);
    if (!list) {
      throw new AppError('Lista não encontrada', 'NOT_FOUND', 404);
    }

    if (list.user_id !== userId) {
      throw new AppError('Acesso não autorizado a esta lista', 'FORBIDDEN', 403);
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;

    if (Object.keys(updateData).length === 0) {
      throw new AppError('Envie os campos que deseja atualizar', 'BAD_REQUEST', 400);
    }

    return await this.listRepo.update(listId, updateData);
  }

  async deleteList(userId: number, listId: number) {
    const list = await this.listRepo.findById(listId);
    if (!list) {
      throw new AppError('Lista não encontrada', 'NOT_FOUND', 404);
    }

    if (list.user_id !== userId) {
      throw new AppError('Acesso não autorizado', 'FORBIDDEN', 403);
    }

    const success = await this.listRepo.delete(listId);
    if (!success) {
      throw new AppError('Falha ao apagar lista', 'INTERNAL_SERVER_ERROR', 500);
    }

    return { success: true };
  }

  // Games in lists
  async addGameToList(userId: number, listId: number, gameId: number) {
    const list = await this.listRepo.findById(listId);
    if (!list) throw new AppError('Lista não encontrada', 'NOT_FOUND', 404);
    if (list.user_id !== userId) throw new AppError('Acesso negado', 'FORBIDDEN', 403);

    const game = await this.gameRepo.findById(gameId);
    if (!game) throw new AppError('Jogo não encontrado', 'NOT_FOUND', 404);

    try {
      await this.listRepo.addGame(listId, gameId);
      return { success: true };
    } catch (err: any) {
      // Verifica violações de constraint unica M:N silent
      if (err.code === '23505') {
         return { success: true, message: 'O jogo já está na lista' };
      }
      throw err;
    }
  }

  async removeGameFromList(userId: number, listId: number, gameId: number) {
    const list = await this.listRepo.findById(listId);
    if (!list) throw new AppError('Lista não encontrada', 'NOT_FOUND', 404);
    if (list.user_id !== userId) throw new AppError('Acesso negado', 'FORBIDDEN', 403);

    await this.listRepo.removeGame(listId, gameId);
    return { success: true };
  }
}
