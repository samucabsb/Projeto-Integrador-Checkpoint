import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { GameTable } from '../types/database';

export class GameRepository {
  async findAll(limit: number, offset: number, search?: string) {
    let query = db.selectFrom('game')
      .select(['id', 'name', 'description', 'genre', 'release_date', 'image_url', 'created_at']);
      
    if (search) {
      query = query.where('name', 'ilike', `%${search}%`);
    }

    return await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();
  }

  async getTopGames(limit: number = 10) {
    return await db.selectFrom('game')
      .leftJoin('review', 'review.game_id', 'game.id')
      .select(({ fn }) => [
        'game.id', 'game.name', 'game.image_url',
        fn.avg<number>('review.rating').as('rating_avg')
      ])
      .groupBy('game.id')
      .orderBy('rating_avg', 'desc')
      .limit(limit)
      .execute();
  }

  async findById(id: number) {
    return await db.selectFrom('game')
      .select(['id', 'name', 'description', 'genre', 'release_date', 'image_url', 'created_at'])
      .where('id', '=', id)
      .executeTakeFirst();
  }

  async create(data: Insertable<GameTable>) {
    return await db.insertInto('game')
      .values(data)
      .returning(['id', 'name', 'description', 'genre', 'release_date', 'image_url', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async update(id: number, data: Updateable<GameTable>) {
    return await db.updateTable('game')
      .set(data)
      .where('id', '=', id)
      .returning(['id', 'name', 'description', 'genre', 'release_date', 'image_url', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async delete(id: number) {
    const deleted = await db.deleteFrom('game')
      .where('id', '=', id)
      .returning(['id'])
      .executeTakeFirst();
    return !!deleted;
  }
}

