import { db } from '../config/db';
import { Insertable } from 'kysely';
import { FeedTable } from '../types/database';

export class FeedRepository {
  async getFeed(user_id: number, limit: number, offset: number) {
    // Query padrão exigida no documento DGC:
    // SELECT * FROM feed WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?
    
    return await db.selectFrom('feed')
      .innerJoin('user as actor', 'actor.id', 'feed.actor_id')
      .select([
        'feed.id', 
        'feed.user_id', 
        'feed.actor_id', 
        'feed.type', 
        'feed.reference_id', 
        'feed.created_at',
        'actor.username as actor_username'
      ])
      .where('feed.user_id', '=', user_id)
      .orderBy('feed.created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();
  }

  // Insert batch for fan-out
  async createFeeds(feeds: Insertable<FeedTable>[]) {
    // A documentação pede "fan-out on write", ou seja, uma tupla enviada pra cada seguidor
    if (feeds.length === 0) return;
    
    return await db.insertInto('feed')
      .values(feeds)
      .execute();
  }
}
