import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { GameTable } from '../types/database';

export class GameRepository {
  async findAll(limit: number, offset: number) {
    return await db.selectFrom('game')
      .select(['id', 'name', 'description', 'genre', 'release_date', 'image_url', 'created_at'])
      .limit(limit)
      .offset(offset)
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

