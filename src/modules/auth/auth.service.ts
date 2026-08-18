import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { User, RefreshToken, Client } from '../../database/models/index.js';
import { generateTokenPair, verifyRefreshToken } from '../../shared/utils/jwt.js';
import { AppError } from '../../shared/utils/errors.js';
import type { LoginInput, PortalLoginInput } from './auth.validation.js';
import type { TokenPair, AuthUser, AuthClient } from '../../shared/types/auth.js';

export const authService = {
  async login(data: LoginInput): Promise<{ user: AuthUser; access_token: string; refresh_token: string; expires_in: number }> {
    const user = await User.findOne({
      where: { email: data.email, is_active: true },
    });

    if (!user) {
      throw AppError.unauthorized('Email ou senha inválidos');
    }

    const isValidPassword = await bcrypt.compare(data.password, user.password_hash);

    if (!isValidPassword) {
      throw AppError.unauthorized('Email ou senha inválidos');
    }

    // Update last login
    await user.update({ last_login_at: new Date() });

    // Generate tokens
    const tokens = generateTokenPair(user.id, user.role);

    // Store refresh token
    await RefreshToken.create({
      id: uuidv4(),
      token: tokens.refresh_token,
      user_id: user.id,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    const authUser: AuthUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
    };

    return {
      user: authUser,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_in: tokens.expires_in,
    };
  },

  async portalLogin(data: PortalLoginInput): Promise<{ client: AuthClient; access_token: string; refresh_token: string; expires_in: number }> {
    // Normalize CPF/CNPJ
    const normalizedCpfCnpj = data.cpf_cnpj.replace(/[^\d]/g, '');

    // Find client by CPF/CNPJ
    const client = await Client.findOne({
      where: { cpf_cnpj: normalizedCpfCnpj, status: 'active' },
    });

    if (!client) {
      throw AppError.unauthorized('CPF/CNPJ ou número do processo inválidos');
    }

    // Verify that the client has a process with the given number
    const { Process } = await import('../../database/models/index.js');
    const process = await Process.findOne({
      where: {
        client_id: client.id,
        process_number: data.process_number,
      },
    });

    if (!process) {
      throw AppError.unauthorized('CPF/CNPJ ou número do processo inválidos');
    }

    // Enable portal access if not already enabled
    if (!client.portal_access) {
      await client.update({ portal_access: true });
    }

    // Generate tokens
    const tokens = generateTokenPair(client.id, 'client');

    // Store refresh token
    await RefreshToken.create({
      id: uuidv4(),
      token: tokens.refresh_token,
      client_id: client.id,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    const authClient: AuthClient = {
      id: client.id,
      name: client.name,
      cpf_cnpj: client.cpf_cnpj,
      email: client.email,
    };

    return {
      client: authClient,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_in: tokens.expires_in,
    };
  },

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      const payload = verifyRefreshToken(refreshToken);

      // Check if refresh token exists in database
      const storedToken = await RefreshToken.findOne({
        where: { token: refreshToken },
      });

      if (!storedToken) {
        throw AppError.unauthorized('Refresh token inválido ou expirado');
      }

      // Check if token is expired
      if (new Date() > storedToken.expires_at) {
        await storedToken.destroy();
        throw AppError.unauthorized('Refresh token expirado');
      }

      // Generate new token pair
      const newTokens = generateTokenPair(payload.sub, payload.role);

      // Update refresh token in database
      await storedToken.update({
        token: newTokens.refresh_token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      return newTokens;
    } catch (error: any) {
      if (error instanceof AppError) {
        throw error;
      }
      throw AppError.unauthorized('Refresh token inválido');
    }
  },

  async logout(userId: string): Promise<void> {
    await RefreshToken.destroy({
      where: { user_id: userId },
    });
  },

  async portalLogout(clientId: string): Promise<void> {
    await RefreshToken.destroy({
      where: { client_id: clientId },
    });
  },

  async getMe(userId: string): Promise<AuthUser> {
    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'avatar_url'],
    });

    if (!user) {
      throw AppError.notFound('Usuário');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
    };
  },

  async getPortalMe(clientId: string): Promise<AuthClient> {
    const client = await Client.findByPk(clientId, {
      attributes: ['id', 'name', 'cpf_cnpj', 'email'],
    });

    if (!client) {
      throw AppError.notFound('Cliente');
    }

    return {
      id: client.id,
      name: client.name,
      cpf_cnpj: client.cpf_cnpj,
      email: client.email,
    };
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw AppError.notFound('Usuário');
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);

    if (!isValidPassword) {
      throw AppError.badRequest('Senha atual incorreta');
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await user.update({ password_hash: passwordHash });
  },
};
