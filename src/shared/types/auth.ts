import { Role } from '../constants/roles.js';

export interface JwtPayload {
  sub: string;
  role?: Role;
  type?: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar_url?: string;
}

export interface AuthClient {
  id: string;
  name: string;
  cpf_cnpj: string;
  email?: string;
}
