import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { registerSchema, loginSchema, refreshSchema } from '../schemas/auth.schema';
import { AuthRequest } from '../middlewares/auth.middleware';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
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
}
