import { FollowRepository } from '../repositories/follow.repository';
import { feedQueue, notificationQueue } from '../config/bullmq';
import { AppError } from '../utils/errors';
import { UserRepository } from '../repositories/user.repository';

export class FollowService {
  private followRepo: FollowRepository;
  private userRepo: UserRepository;

  constructor() {
    this.followRepo = new FollowRepository();
    this.userRepo = new UserRepository();
  }

  async followUser(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new AppError('Você não pode seguir a si mesmo', 'BAD_REQUEST', 400);
    }

    const targetUser = await this.userRepo.findById(followingId);
    if (!targetUser) throw new AppError('Usuário não encontrado', 'NOT_FOUND', 404);

    try {
      await this.followRepo.addFollow({ follower_id: followerId, following_id: followingId });

      // Fan-out on write para Follow com ID único para evitar processamentos repedidos/duplicados no BullMQ
      await feedQueue.add('new-follow', {
        actor_id: followerId,
        type: 'follow',
        reference_id: followingId,
        target_user_id: followingId,
      }, { jobId: `follow-${followerId}-${followingId}` });

      // Notificar o usuário seguido
      await notificationQueue.add('new-follower', {
        user_id: followingId,
        type: 'follow',
        reference_id: followerId,
      }, { jobId: `notif-follow-${followerId}-${followingId}` });

      return { success: true };
    } catch (err: any) {
       if (err.code === '23505') {
         return { success: true, message: 'Você já segue este usuário' };
       }
       throw err;
    }
  }

  async unfollowUser(followerId: number, followingId: number) {
    await this.followRepo.removeFollow(followerId, followingId);
    return { success: true };
  }

  async getFollowers(userId: number) {
    return await this.followRepo.getFollowers(userId);
  }

  async getFollowing(userId: number) {
    return await this.followRepo.getFollowing(userId);
  }
}
