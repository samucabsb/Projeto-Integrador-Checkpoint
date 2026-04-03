import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

export const notificationRouter = Router();
const notificationController = new NotificationController();

notificationRouter.get('/', authenticateToken, notificationController.getAll);
notificationRouter.get('/unread-count', authenticateToken, notificationController.getUnreadCount);
notificationRouter.put('/mark-all-read', authenticateToken, notificationController.markAllAsRead);
notificationRouter.put('/:id/read', authenticateToken, notificationController.markAsRead);
