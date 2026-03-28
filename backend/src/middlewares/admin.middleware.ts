import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { AppError } from '../utils/errors';
import { UserRepository } from '../repositories/user.repository';

// Para simplificar, consideramos admin o usuário inicial da seed com username 'admin'
export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
    }
    if (req.user.role !== 'admin') {
      throw new AppError('Acesso negado. Requer privilégios de administrador.', 'FORBIDDEN', 403);
    }

    next();
  } catch (error) {
    next(error);
  }
};
