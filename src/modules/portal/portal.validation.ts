import { z } from 'zod';

export const listPortalProcessesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  area: z.enum(['civel', 'trabalhista', 'previdenciaria']).optional(),
  status: z.enum(['em_andamento', 'aguardando', 'prazo_critico', 'arquivado', 'ganho', 'perdido']).optional(),
  sort: z.enum(['process_number', 'created_at', 'area']).default('created_at'),
  order: z.enum(['ASC', 'DESC']).default('DESC'),
});

export const listPortalContractsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['draft', 'final', 'signed', 'cancelled']).optional(),
  sort: z.enum(['created_at', 'status']).default('created_at'),
  order: z.enum(['ASC', 'DESC']).default('DESC'),
});

export const listPortalNotificationsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['contract', 'process', 'deadline', 'info']).optional(),
  read: z.enum(['true', 'false']).transform((val) => val === 'true').optional(),
  sort: z.enum(['created_at']).default('created_at'),
  order: z.enum(['ASC', 'DESC']).default('DESC'),
});

export const signContractSchema = z.object({
  contract_id: z.string().uuid('ID do contrato inválido'),
});

export type ListPortalProcessesInput = z.infer<typeof listPortalProcessesSchema>;
export type ListPortalContractsInput = z.infer<typeof listPortalContractsSchema>;
export type ListPortalNotificationsInput = z.infer<typeof listPortalNotificationsSchema>;
