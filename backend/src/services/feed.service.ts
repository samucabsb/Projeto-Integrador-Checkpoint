import { FeedRepository } from '../repositories/feed.repository';

export class FeedService {
  private feedRepo: FeedRepository;

  constructor() {
    this.feedRepo = new FeedRepository();
  }

  async getFeed(userId: number, limit: number, offset: number) {
    return await this.feedRepo.getFeed(userId, limit, offset);
  }

  async getUserActivity(actorId: number, limit: number, offset: number) {
    return await this.feedRepo.getUserActivity(actorId, limit, offset);
  }
}
