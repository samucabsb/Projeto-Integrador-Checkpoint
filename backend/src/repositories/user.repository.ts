import { db } from '../config/db';
import { Insertable } from 'kysely';
import { UserTable } from '../types/database';

export class UserRepository {
  async findByEmail(email: string) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'password_hash', 'role', 'created_at'])
      .where('email', '=', email)
      .executeTakeFirst();
  }

  async findByUsername(username: string) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'role', 'created_at'])
      .where('username', '=', username)
      .executeTakeFirst();
  }

  async findById(id: number) {
    return await db.selectFrom('user')
      .select(['id', 'username', 'email', 'role', 'created_at'])
      .where('id', '=', id)
      .executeTakeFirst();
  }

  async create(user: Insertable<UserTable>) {
    return await db.insertInto('user')
      .values(user)
      .returning(['id', 'username', 'email', 'role', 'created_at'])
      .executeTakeFirstOrThrow();
  }
}
