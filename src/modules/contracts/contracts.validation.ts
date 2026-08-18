import { z } from 'zod';

// --- Block field schema ---
const contractFieldSchema = z.object({
  key: z.string().min(1, 'Campo key é obrigatório'),
  label: z.string().min(1, 'Campo label é obrigatório'),
  type: z.enum(['text', 'number', 'currency', 'percentage', 'date', 'select', 'textarea']),
  value: z.string().optional(),
  required: z.boolean().default(false),
  placeholder: z.string().optional(),
  options: z.array(z.string()).optional(),
  auto_fill: z.string().optional(),
});

// --- Block schema ---
const contractBlockSchema = z.object({
  type: z.string().min(1, 'Tipo do bloco é obrigatório'),
  order: z.number().int().min(0, 'Ordem deve ser um número positivo'),
  enabled: z.boolean().default(true),
  is_multiple: z.boolean().default(false),
  fields: z.array(contractFieldSchema).default([]),
});

// --- Create contract ---
export const createContractSchema = z.object({
  client_id: z.string().uuid('ID do cliente inválido'),
  template_id: z.string().uuid('ID do template inválido').optional(),
  blocks: z.array(contractBlockSchema).default([]),
});

// --- Update contract ---
export const updateContractSchema = createContractSchema.partial();

// --- List contracts ---
export const listContractsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['draft', 'sent', 'final', 'signed', 'cancelled']).optional(),
  client_id: z.string().uuid().optional(),
  sort: z.enum(['created_at', 'status']).default('created_at'),
  order: z.enum(['ASC', 'DESC']).default('DESC'),
});

// --- Update status ---
export const updateStatusSchema = z.object({
  status: z.enum(['draft', 'sent', 'final', 'signed', 'cancelled']),
});

// --- Sign contract ---
export const signContractSchema = z.object({
  signed_by_client_id: z.string().uuid('ID do cliente inválido'),
});

// --- Inferred types ---
export type CreateContractInput = z.infer<typeof createContractSchema>;
export type UpdateContractInput = z.infer<typeof updateContractSchema>;
export type ListContractsInput = z.infer<typeof listContractsSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type SignContractInput = z.infer<typeof signContractSchema>;
