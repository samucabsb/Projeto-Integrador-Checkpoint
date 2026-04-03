import { db } from '../config/db';
import { Insertable, Updateable, sql } from 'kysely';
import { ReviewTable } from '../types/database';

export class ReviewRepository {
  async findAll(limit: number, offset: number) {
    return await db.selectFrom('review')
      .innerJoin('user', 'user.id', 'review.user_id')
      .select([
        'review.id', 'review.user_id', 'review.game_id', 'review.rating', 'review.comment', 'review.created_at',
        'user.username', 'user.avatar_url',
        sql<number>`(SELECT COUNT(*) FROM review_like WHERE review_id = review.id)`.as('likes_count')
      ])
      .limit(limit)
      .offset(offset)
      .orderBy('review.created_at', 'desc')
      .execute();
  }

  async findByGameId(game_id: number, limit: number, offset: number) {
    return await db.selectFrom('review')
      .innerJoin('user', 'user.id', 'review.user_id')
      .select([
        'review.id', 'review.user_id', 'review.game_id', 'review.rating', 'review.comment', 'review.created_at',
        'user.username', 'user.avatar_url',
        sql<number>`(SELECT COUNT(*) FROM review_like WHERE review_id = review.id)`.as('likes_count')
      ])
      .where('review.game_id', '=', game_id)
      .limit(limit)
      .offset(offset)
      .orderBy('review.created_at', 'desc')
      .execute();
  }

  async findByUserId(user_id: number, limit: number, offset: number) {
    return await db.selectFrom('review')
      .innerJoin('game', 'game.id', 'review.game_id')
      .select([
        'review.id', 'review.user_id', 'review.game_id', 'review.rating', 'review.comment', 'review.created_at',
        'game.name as game_name', 'game.image_url as game_image_url',
        sql<number>`(SELECT COUNT(*) FROM review_like WHERE review_id = review.id)`.as('likes_count')
      ])
      .where('review.user_id', '=', user_id)
      .limit(limit)
      .offset(offset)
      .orderBy('review.created_at', 'desc')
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

  async likeReview(user_id: number, review_id: number) {
    return await db.insertInto('review_like')
      .values({ user_id, review_id })
      .executeTakeFirst();
  }

  async unlikeReview(user_id: number, review_id: number) {
    return await db.deleteFrom('review_like')
      .where('user_id', '=', user_id)
      .where('review_id', '=', review_id)
      .executeTakeFirst();
  }
}

