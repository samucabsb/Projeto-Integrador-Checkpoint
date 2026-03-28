import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { registerSchema, loginSchema, refreshSchema } from '../schemas/auth.schema';
import { AuthRequest } from '../middlewares/auth.middleware';
import { UserRepository } from '../repositories/user.repository';
import { AppError } from '../utils/errors';
import { z } from 'zod';

export class AuthController {
  private authService: AuthService;
  private userRepository: UserRepository;

  constructor() {
    this.authService = new AuthService();
    this.userRepository = new UserRepository();
  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = registerSchema.parse(req.body);
      const user = await this.authService.register(data);
      
      res.status(201).json({
        data: user,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = loginSchema.parse(req.body);
      const result = await this.authService.login(data);
      
      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);
      const result = await this.authService.refresh(refreshToken);
      
      res.status(200).json({
        data: result,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
  
  logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        await this.authService.logout(req.user.id);
      }
      res.status(200).json({
        data: { message: 'Logout realizado com sucesso' },
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);
      
      const user = await this.userRepository.findById(req.user.id);
      if (!user) throw new AppError('Usuário não encontrado', 'NOT_FOUND', 404);

      res.status(200).json({
        data: user,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  updateMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);

      const updateSchema = z.object({
        username: z.string().min(3).max(100).optional(),
        avatar_url: z.string().url().optional().nullable(),
      });

      const data = updateSchema.parse(req.body);

      if (data.username) {
        const existing = await this.userRepository.findByUsername(data.username);
        if (existing && existing.id !== req.user.id) {
          throw new AppError('Nome de usuário já em uso', 'USERNAME_IN_USE', 409);
        }
      }

      const updated = await this.userRepository.update(req.user.id, data);

      res.status(200).json({
        data: updated,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };

  getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) throw new AppError('Não autorizado', 'UNAUTHORIZED', 401);

      const users = await this.userRepository.findAll();

      res.status(200).json({
        data: users,
        error: null,
      });
    } catch (err) {
      next(err);
    }
  };
}

