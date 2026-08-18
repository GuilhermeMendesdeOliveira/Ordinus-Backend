import { z } from 'zod';

export const createProcessSchema = z.object({
  process_number: z.string().min(1, 'Número do processo é obrigatório').max(50),
  client_id: z.string().uuid('ID do cliente inválido'),
  area: z.string().transform((val) => {
    const normalized = val.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (['civel', 'trabalhista', 'previdenciaria'].includes(normalized)) {
      return normalized as 'civel' | 'trabalhista' | 'previdenciaria';
    }
    return val;
  }).pipe(z.enum(['civel', 'trabalhista', 'previdenciaria'], {
    errorMap: () => ({ message: 'Área deve ser civel, trabalhista ou previdenciaria' }),
  })),
  status: z
    .string()
    .transform((val) => {
      const map: Record<string, string> = {
        'Em andamento': 'em_andamento',
        'Aguardando': 'aguardando',
        'Prazo critico': 'prazo_critico',
        'Arquivado': 'arquivado',
        'Ganho': 'ganho',
        'Perdido': 'perdido',
        'em_andamento': 'em_andamento',
        'aguardando': 'aguardando',
        'prazo_critico': 'prazo_critico',
        'arquivado': 'arquivado',
        'ganho': 'ganho',
        'perdido': 'perdido',
      };
      return map[val] || val;
    })
    .pipe(z.enum(['em_andamento', 'aguardando', 'prazo_critico', 'arquivado', 'ganho', 'perdido']))
    .optional()
    .default('em_andamento'),
  comarca: z.string().max(100).optional(),
  vara: z.string().max(100).optional(),
  classe_judicial: z.string().max(150).optional(),
  valor_causa: z.union([z.number(), z.string()]).optional().transform((val) => {
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^\d.,]/g, '').replace(',', '.');
      const num = parseFloat(cleaned);
      return isNaN(num) ? undefined : num;
    }
    return val;
  }),
  description: z.string().optional(),
  notes: z.string().optional(),
  assigned_user_id: z.string().uuid('ID do usuário inválido').optional(),
});

export const updateProcessSchema = createProcessSchema.partial();

export const listProcessesSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  search: z.string().optional(),
  area: z.enum(['civel', 'trabalhista', 'previdenciaria']).optional(),
  status: z
    .enum(['em_andamento', 'aguardando', 'prazo_critico', 'arquivado', 'ganho', 'perdido'])
    .optional(),
  client_id: z.string().uuid().optional(),
  assigned_user_id: z.string().uuid().optional(),
  sort: z.enum(['process_number', 'created_at']).optional().default('created_at'),
  order: z.enum(['ASC', 'DESC']).optional().default('DESC'),
});

export const createMovementSchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Data inválida',
  }),
  title: z.string().min(1, 'Título é obrigatório').max(255),
  description: z.string().optional(),
});

export type CreateProcessInput = z.infer<typeof createProcessSchema>;
export type UpdateProcessInput = z.infer<typeof updateProcessSchema>;
export type ListProcessesInput = z.infer<typeof listProcessesSchema>;
export type CreateMovementInput = z.infer<typeof createMovementSchema>;
