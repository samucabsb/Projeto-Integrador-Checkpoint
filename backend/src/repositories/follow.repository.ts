import { db } from '../config/db';
import { Insertable } from 'kysely';
import { FollowTable } from '../types/database';

export class FollowRepository {
  async addFollow(data: Insertable<FollowTable>) {
    return await db.insertInto('follow')
      .values(data)
      .executeTakeFirst();
  }

  async removeFollow(follower_id: number, following_id: number) {
    const result = await db.deleteFrom('follow')
      .where('follower_id', '=', follower_id)
      .where('following_id', '=', following_id)
      .executeTakeFirst();
    return !!result;
  }

  async getFollowers(user_id: number) {
    return await db.selectFrom('follow')
      .innerJoin('user', 'user.id', 'follow.follower_id')
      .select(['user.id', 'user.username'])
      .where('follow.following_id', '=', user_id)
      .execute();
  }

  async getFollowing(user_id: number) {
    return await db.selectFrom('follow')
      .innerJoin('user', 'user.id', 'follow.following_id')
      .select(['user.id', 'user.username'])
      .where('follow.follower_id', '=', user_id)
      .execute();
  }
}
