import { z } from 'zod';

export const createCustomBlockSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  icon: z.string().min(1, 'Ícone é obrigatório'),
  fields_schema: z.any(),
  is_multiple: z.boolean().default(false),
});

export const updateCustomBlockSchema = createCustomBlockSchema.partial();

export const listCustomBlocksSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().optional(),
});

export type CreateCustomBlockInput = z.infer<typeof createCustomBlockSchema>;
export type UpdateCustomBlockInput = z.infer<typeof updateCustomBlockSchema>;
export type ListCustomBlocksInput = z.infer<typeof listCustomBlocksSchema>;
