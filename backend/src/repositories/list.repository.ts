import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { ListTable, ListGamesTable } from '../types/database';

export class ListRepository {
  async findByUserId(user_id: number, limit: number, offset: number) {
    const lists = await db.selectFrom('list')
      .select(['id', 'user_id', 'name', 'created_at'])
      .where('user_id', '=', user_id)
      .limit(limit)
      .offset(offset)
      .orderBy('created_at', 'desc')
      .execute();

    // Podemos simplificar buscando os jogos atrelados, mas isso fere a escalabilidade caso a lista tenha milhares,
    // o padrão é buscar paginado. Aqui buscamos os game_ids atrelados pra facilitar consumo do front no mock.
    // Para listas simples é OK acoplar os IDs pra agilizar.
    
    // N+1 problem mitigado (buscando jogos das listas em uma query separada in)
    if(lists.length === 0) return lists;
    
    const listIds = lists.map(l => l.id);
    const listGames = await db.selectFrom('list_games')
      .innerJoin('game', 'game.id', 'list_games.game_id')
      .select(['list_games.list_id', 'game.id as game_id', 'game.image_url'])
      .where('list_games.list_id', 'in', listIds)
      .execute();

    return lists.map(list => {
      const listGamesForThis = listGames.filter(lg => lg.list_id === list.id);
      return {
        ...list,
        game_ids: listGamesForThis.map(lg => lg.game_id),
        games: listGamesForThis.slice(0, 4).map(lg => ({ id: lg.game_id, image_url: lg.image_url }))
      };
    });
  }

  async findById(id: number) {
    return await db.selectFrom('list')
      .select(['id', 'user_id', 'name', 'created_at'])
      .where('id', '=', id)
      .executeTakeFirst();
  }

  async getListDetails(id: number) {
    const list = await this.findById(id);
    if (!list) return null;

    const games = await db.selectFrom('list_games')
      .innerJoin('game', 'game.id', 'list_games.game_id')
      .select(['game.id', 'game.name', 'game.image_url', 'game.release_date', 'game.genre'])
      .where('list_games.list_id', '=', id)
      .execute();

    return {
      ...list,
      games
    };
  }

  async create(data: Insertable<ListTable>) {
    return await db.insertInto('list')
      .values(data)
      .returning(['id', 'user_id', 'name', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async update(id: number, data: Updateable<ListTable>) {
    return await db.updateTable('list')
      .set(data)
      .where('id', '=', id)
      .returning(['id', 'user_id', 'name', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async delete(id: number) {
    const result = await db.deleteFrom('list')
      .where('id', '=', id)
      .returning(['id'])
      .executeTakeFirst();
    return !!result;
  }

  // Operações Many-to-Many
  async addGame(list_id: number, game_id: number) {
    return await db.insertInto('list_games')
      .values({ list_id, game_id })
      .executeTakeFirst();
  }

  async removeGame(list_id: number, game_id: number) {
    return await db.deleteFrom('list_games')
      .where('list_id', '=', list_id)
      .where('game_id', '=', game_id)
      .executeTakeFirst();
  }
}
