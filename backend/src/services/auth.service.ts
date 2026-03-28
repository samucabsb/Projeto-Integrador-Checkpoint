import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { RegisterInput, LoginInput } from '../schemas/auth.schema';
import { AppError } from '../utils/errors';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(data: RegisterInput) {
    const existingEmail = await this.userRepository.findByEmail(data.email);
    if (existingEmail) {
      throw new AppError('E-mail já está em uso.', 'EMAIL_IN_USE', 409);
    }

    const existingUsername = await this.userRepository.findByUsername(data.username);
    if (existingUsername) {
      throw new AppError('Nome de usuário já está em uso.', 'USERNAME_IN_USE', 409);
    }

    const password_hash = await bcrypt.hash(data.password, 10);

    const newUser = await this.userRepository.create({
      username: data.username,
      email: data.email,
      password_hash,
    });

    return newUser;
  }

  async login(data: LoginInput) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new AppError('Credenciais inválidas.', 'INVALID_CREDENTIALS', 401);
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Credenciais inválidas.', 'INVALID_CREDENTIALS', 401);
    }

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    // Armazena no "banco" (Redis) conforme requerido para invalidação futura
    await redis.set(`refresh_token:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        role: user.role,
        created_at: user.created_at,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(token: string) {
    try {
      const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as { id: number };
      
      const storedToken = await redis.get(`refresh_token:${decoded.id}`);
      
      if (storedToken !== token) {
        throw new AppError('Refresh token inválido ou revogado', 'UNAUTHORIZED', 401);
      }

      const user = await this.userRepository.findById(decoded.id);
      if (!user) {
        throw new AppError('Usuário não encontrado', 'USER_NOT_FOUND', 404);
      }

      const newAccessToken = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      // Rotaciona o refresh token para maior segurança (opcional, mas recomendado)
      const newRefreshToken = jwt.sign(
        { id: user.id },
        env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );
      await redis.set(`refresh_token:${user.id}`, newRefreshToken, 'EX', 7 * 24 * 60 * 60);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (err) {
      throw new AppError('Refresh token inválido/expirado', 'UNAUTHORIZED', 401);
    }
  }

  async logout(userId: number) {
    await redis.del(`refresh_token:${userId}`);
  }
}
