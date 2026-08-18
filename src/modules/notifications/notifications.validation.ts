import { z } from 'zod';

export const listNotificationsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  recipient_type: z.enum(['user', 'client']).optional(),
  recipient_id: z.string().uuid('ID do destinatário inválido').optional(),
  type: z.enum(['contract', 'process', 'deadline', 'info']).optional(),
  read: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
});

export type ListNotificationsInput = z.infer<typeof listNotificationsSchema>;
