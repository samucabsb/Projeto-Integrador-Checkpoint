import { NotificationRepository } from '../repositories/notification.repository';
import { Insertable } from 'kysely';
import { NotificationTable } from '../types/database';

export class NotificationService {
  private repo: NotificationRepository;

  constructor() {
    this.repo = new NotificationRepository();
  }

  async getNotifications(userId: number, limit = 20, offset = 0) {
    return await this.repo.findByUserId(userId, limit, offset);
  }

  async getUnreadCount(userId: number) {
    return await this.repo.getUnreadCount(userId);
  }

  async markAsRead(id: number) {
    return await this.repo.markAsRead(id);
  }

  async markAllAsRead(userId: number) {
    return await this.repo.markAllAsRead(userId);
  }

  async createNotification(data: Insertable<NotificationTable>) {
    return await this.repo.create(data);
  }
}
