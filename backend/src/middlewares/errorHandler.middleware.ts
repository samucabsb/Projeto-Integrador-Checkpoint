import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      data: null,
      error: { message: err.message, code: err.code },
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      data: null,
      error: { message: err.errors[0].message, code: 'VALIDATION_ERROR' },
    });
  }

  logger.error(err);

  return res.status(500).json({
    data: null,
    error: { message: 'Erro interno no servidor.', code: 'INTERNAL_SERVER_ERROR' },
  });
};
