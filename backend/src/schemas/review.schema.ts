import { z } from 'zod';

export const createReviewSchema = z.object({
  game_id: z.number().int().positive('ID de jogo inválido'),
  rating: z.number().int().min(1, 'A nota mínima é 1').max(5, 'A nota máxima é 5'),
  comment: z.string().max(1000, 'O comentário deve ter no máximo 1000 caracteres').optional(),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
