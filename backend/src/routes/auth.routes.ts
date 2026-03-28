import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { limiter } from '../middlewares/rateLimiter.middleware';

export const authRouter = Router();
const authController = new AuthController();

authRouter.post('/register', limiter, authController.register);
authRouter.post('/login', limiter, authController.login);
authRouter.post('/refresh', limiter, authController.refresh);
authRouter.post('/logout', authenticateToken, authController.logout);

// Profile management
authRouter.get('/me', authenticateToken, authController.getMe);
authRouter.put('/me', authenticateToken, authController.updateMe);

// User discovery
authRouter.get('/users', authenticateToken, authController.getAllUsers);

