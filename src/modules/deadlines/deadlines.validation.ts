import { z } from 'zod';

export const createDeadlineSchema = z.object({
  process_id: z.string().uuid('ID do processo inválido'),
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  type: z.enum(['contestacao', 'audiencia', 'julgamento', 'recurso', 'pericia', 'outro'], {
    errorMap: () => ({ message: 'Tipo inválido' }),
  }),
  due_date: z.string(),
});

export const updateDeadlineSchema = z.object({
  process_id: z.string().uuid('ID do processo inválido').optional(),
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  type: z.enum(['contestacao', 'audiencia', 'julgamento', 'recurso', 'pericia', 'outro'], {
    errorMap: () => ({ message: 'Tipo inválido' }),
  }).optional(),
  due_date: z.string().optional(),
  status: z.enum(['pendente', 'concluido', 'atrasado'], {
    errorMap: () => ({ message: 'Status inválido' }),
  }).optional(),
});

export const listDeadlinesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  type: z.enum(['contestacao', 'audiencia', 'julgamento', 'recurso', 'pericia', 'outro']).optional(),
  status: z.enum(['pendente', 'concluido', 'atrasado']).optional(),
  process_id: z.string().uuid().optional(),
  sort: z.enum(['due_date', 'created_at', 'title']).default('due_date'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

export type CreateDeadlineInput = z.infer<typeof createDeadlineSchema>;
export type UpdateDeadlineInput = z.infer<typeof updateDeadlineSchema>;
export type ListDeadlinesInput = z.infer<typeof listDeadlinesSchema>;
