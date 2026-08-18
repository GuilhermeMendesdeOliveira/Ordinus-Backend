import { z } from 'zod';

export const createCustomClauseSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres'),
  category: z.string().optional(),
  content: z.string().min(1, 'Conteúdo é obrigatório'),
});

export const updateCustomClauseSchema = createCustomClauseSchema.partial();

export const listCustomClausesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().optional(),
  category: z.string().optional(),
});

export type CreateCustomClauseInput = z.infer<typeof createCustomClauseSchema>;
export type UpdateCustomClauseInput = z.infer<typeof updateCustomClauseSchema>;
export type ListCustomClausesInput = z.infer<typeof listCustomClausesSchema>;
