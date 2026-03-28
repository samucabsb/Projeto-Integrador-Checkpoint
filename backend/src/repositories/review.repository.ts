import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { ReviewTable } from '../types/database';

export class ReviewRepository {
  async findAll(limit: number, offset: number) {
    return await db.selectFrom('review')
      .select(['id', 'user_id', 'game_id', 'rating', 'comment', 'created_at'])
      .limit(limit)
      .offset(offset)
      .orderBy('created_at', 'desc')
      .execute();
  }

  async findByGameId(game_id: number, limit: number, offset: number) {
    return await db.selectFrom('review')
      .select(['id', 'user_id', 'game_id', 'rating', 'comment', 'created_at'])
      .where('game_id', '=', game_id)
      .limit(limit)
      .offset(offset)
      .orderBy('created_at', 'desc')
      .execute();
  }

  async findById(id: number) {
    return await db.selectFrom('review')
      .select(['id', 'user_id', 'game_id', 'rating', 'comment', 'created_at'])
      .where('id', '=', id)
      .executeTakeFirst();
  }

  async create(data: Insertable<ReviewTable>) {
    return await db.insertInto('review')
      .values(data)
      .returning(['id', 'user_id', 'game_id', 'rating', 'comment', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async update(id: number, data: Updateable<ReviewTable>) {
    return await db.updateTable('review')
      .set(data)
      .where('id', '=', id)
      .returning(['id', 'user_id', 'game_id', 'rating', 'comment', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async delete(id: number) {
    const result = await db.deleteFrom('review')
      .where('id', '=', id)
      .returning(['id'])
      .executeTakeFirst();
    return !!result;
  }
}
