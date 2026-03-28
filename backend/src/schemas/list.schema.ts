import { z } from 'zod';

export const createListSchema = z.object({
  name: z.string().min(1, 'O nome da lista é obrigatório').max(100),
  game_ids: z.array(z.number().int().positive()).optional().default([]),
});

export const updateListSchema = z.object({
  name: z.string().min(1).max(100).optional(),
});

export const addGameToListSchema = z.object({
  game_id: z.number().int().positive('ID de jogo inválido'),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export type CreateListInput = z.infer<typeof createListSchema>;
export type UpdateListInput = z.infer<typeof updateListSchema>;
