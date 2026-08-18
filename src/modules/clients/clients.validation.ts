import { z } from 'zod';

export const createClientSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  cpf_cnpj: z.string().min(11, 'CPF/CNPJ inválido').max(20),
  rg: z.string().max(20).optional(),
  email: z.string().email('Email inválido').max(255).optional(),
  phone: z.string().max(20).optional(),
  address_street: z.string().min(1, 'Rua é obrigatória').max(255),
  address_number: z.string().min(1, 'Número é obrigatório').max(20),
  address_neighborhood: z.string().min(1, 'Bairro é obrigatório').max(100),
  address_city: z.string().min(1, 'Cidade é obrigatória').max(100),
  address_uf: z.string().length(2, 'UF deve ter 2 caracteres'),
  address_zip: z.string().max(10).optional(),
  portal_access: z.boolean().default(false),
  assigned_user_id: z.string().uuid('ID do usuário inválido').optional(),
  notes: z.string().optional(),
});

export const updateClientSchema = createClientSchema.partial();

export const listClientsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive', 'pending']).optional(),
  assigned_user_id: z.string().uuid().optional(),
  sort: z.enum(['name', 'created_at']).default('created_at'),
  order: z.enum(['ASC', 'DESC']).default('DESC'),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
export type ListClientsInput = z.infer<typeof listClientsSchema>;
