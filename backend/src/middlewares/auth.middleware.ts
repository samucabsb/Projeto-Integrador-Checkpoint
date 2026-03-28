import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    role: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    throw new AppError('Token de autenticação não fornecido', 'UNAUTHORIZED', 401);
  }

  jwt.verify(token, env.JWT_SECRET, (err, user) => {
    if (err) {
      throw new AppError('Token de autenticação inválido ou expirado', 'UNAUTHORIZED', 401);
    }
    
    req.user = user as { id: number; username: string; role: string };
    next();
  });
};
