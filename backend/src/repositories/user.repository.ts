import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { UserTable } from '../types/database';

export class UserRepository {
  async findByEmail(email: string) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'password_hash', 'avatar_url', 'role', 'created_at'])
      .where('email', '=', email)
      .executeTakeFirst();
  }

  async findByUsername(username: string) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'avatar_url', 'role', 'created_at'])
      .where('username', '=', username)
      .executeTakeFirst();
  }

  async findById(id: number) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'avatar_url', 'role', 'created_at'])
      .where('id', '=', id)
      .executeTakeFirst();
  }

  async findAll() {
    return await db.selectFrom('user')
      .select(['id', 'username', 'avatar_url', 'role', 'created_at'])
      .orderBy('created_at', 'desc')
      .execute();
  }

  async create(user: Insertable<UserTable>) {
    return await db.insertInto('user')
      .values(user)
      .returning(['id', 'username', 'email', 'avatar_url', 'role', 'created_at'])
      .executeTakeFirstOrThrow();
  }

  async update(id: number, data: Updateable<UserTable>) {
    return await db.updateTable('user')
      .set({ ...data, updated_at: new Date() })
      .where('id', '=', id)
      .returning(['id', 'username', 'email', 'avatar_url', 'role', 'created_at'])
      .executeTakeFirstOrThrow();
  }
}
