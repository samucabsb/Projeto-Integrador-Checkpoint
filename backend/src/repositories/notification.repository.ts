import { db } from '../config/db';
import { Insertable, Updateable } from 'kysely';
import { NotificationTable } from '../types/database';

export class NotificationRepository {
  async findByUserId(user_id: number, limit: number, offset: number) {
    return await db.selectFrom('notification')
      .selectAll()
      .where('user_id', '=', user_id)
      .limit(limit)
      .offset(offset)
      .orderBy('created_at', 'desc')
      .execute();
  }

  async getUnreadCount(user_id: number) {
    const result = await db.selectFrom('notification')
      .select(({ fn }) => fn.count<number>('id').as('count'))
      .where('user_id', '=', user_id)
      .where('read', '=', false)
      .executeTakeFirst();
    return Number(result?.count || 0);
  }

  async markAsRead(id: number) {
    return await db.updateTable('notification')
      .set({ read: true })
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }

  async markAllAsRead(user_id: number) {
    return await db.updateTable('notification')
      .set({ read: true })
      .where('user_id', '=', user_id)
      .where('read', '=', false)
      .execute();
  }

  async create(data: Insertable<NotificationTable>) {
    return await db.insertInto('notification')
      .values(data)
      .returningAll()
      .executeTakeFirstOrThrow();
  }
}
