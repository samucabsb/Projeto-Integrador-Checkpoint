import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { paginationSchema } from '../schemas/game.schema'; // reusing pagination

export class NotificationController {
  private service: NotificationService;

  constructor() {
    this.service = new NotificationService();
  }

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit, offset } = paginationSchema.parse(req.query);
      const user = (req as any).user;
      const notifications = await this.service.getNotifications(user.id, limit, offset);

      res.status(200).json({ data: notifications, error: null });
    } catch (err) {
      next(err);
    }
  };

  getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      const count = await this.service.getUnreadCount(user.id);
      res.status(200).json({ data: { count }, error: null });
    } catch (err) {
      next(err);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const notification = await this.service.markAsRead(id);
      res.status(200).json({ data: notification, error: null });
    } catch (err) {
      next(err);
    }
  };

  markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      await this.service.markAllAsRead(user.id);
      res.status(200).json({ data: true, error: null });
    } catch (err) {
      next(err);
    }
  };
}
