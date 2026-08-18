import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export const portalLoginSchema = z.object({
  process_number: z.string().min(1, 'Número do processo é obrigatório'),
  cpf_cnpj: z.string().min(11, 'CPF/CNPJ inválido'),
});

export const refreshTokenSchema = z.object({
  refresh_token: z.string().min(1, 'Refresh token é obrigatório'),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(6, 'Senha atual é obrigatória'),
  new_password: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
  confirm_password: z.string().min(8, 'Confirmação de senha é obrigatória'),
}).refine((data) => data.new_password === data.confirm_password, {
  message: 'Senhas não conferem',
  path: ['confirm_password'],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type PortalLoginInput = z.infer<typeof portalLoginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
