import { z } from 'zod';

export const createGameSchema = z.object({
  name: z.string().min(1, 'O nome do jogo é obrigatório').max(150),
  description: z.string().max(2000).optional(),
  genre: z.string().max(100).optional(),
  release_date: z.string().optional().refine((val) => !val || !isNaN(Date.parse(val)), {
    message: "Data inválida",
  }),
  image_url: z.string().url('A imagem deve ser uma URL válida').optional(),
});

export const updateGameSchema = createGameSchema.partial();

export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
  search: z.string().optional(),
});

export type CreateGameInput = z.infer<typeof createGameSchema>;
export type UpdateGameInput = z.infer<typeof updateGameSchema>;
