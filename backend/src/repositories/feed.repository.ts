import { db } from '../config/db';
import { Insertable, sql } from 'kysely';
import { FeedTable } from '../types/database';

export class FeedRepository {
  async getFeed(user_id: number, limit: number, offset: number) {
    return await db.selectFrom('feed')
      .innerJoin('user as actor', 'actor.id', 'feed.actor_id')
      .leftJoin('review', (join) => 
        join.onRef('review.id', '=', 'feed.reference_id')
          .on('feed.type', '=', sql`'review'`)
      )
      .leftJoin('game', 'game.id', 'review.game_id')
      .select([
        'feed.id', 
        'feed.user_id', 
        'feed.actor_id', 
        'feed.type', 
        'feed.reference_id', 
        'feed.created_at',
        'actor.username as actor_username',
        'actor.avatar_url as actor_avatar',
        'review.rating as review_rating',
        'game.name as game_name',
        'game.image_url as game_image',
        sql<number>`(SELECT COUNT(*) FROM review_like WHERE review_id = review.id)`.as('likes_count')
      ])
      .where('feed.user_id', '=', user_id)
      .orderBy('feed.created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();
  }

  // Get activity performed by a specific user (for Profile Recent Activity)
  async getUserActivity(actor_id: number, limit: number, offset: number) {
    return await db.selectFrom('feed')
      .innerJoin('user as actor', 'actor.id', 'feed.actor_id')
      .leftJoin('review', (join) => 
        join.onRef('review.id', '=', 'feed.reference_id')
          .on('feed.type', '=', sql`'review'`)
      )
      .leftJoin('game', 'game.id', 'review.game_id')
      .select([
        'feed.id', 
        'feed.user_id', 
        'feed.actor_id', 
        'feed.type', 
        'feed.reference_id', 
        'feed.created_at',
        'actor.username as actor_username',
        'actor.avatar_url as actor_avatar',
        'review.rating as review_rating',
        'game.name as game_name',
        'game.image_url as game_image',
        sql<number>`(SELECT COUNT(*) FROM review_like WHERE review_id = review.id)`.as('likes_count')
      ])
      .where('feed.actor_id', '=', actor_id)
      .groupBy(['feed.id', 'feed.user_id', 'feed.actor_id', 'feed.type', 'feed.reference_id', 'feed.created_at', 'actor.username', 'actor.avatar_url', 'review.rating', 'game.name', 'game.image_url', 'review.id']) // Avoid many duplicate entries if fan-out exists, though here we just want the 'original' events effectively.
      .orderBy('feed.created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();
  }

  async createFeeds(data: Insertable<FeedTable>[]) {
    if (data.length === 0) return;
    return await db.insertInto('feed')
      .values(data)
      .execute();
  }
}
