import jwt, { SignOptions } from 'jsonwebtoken';
import { jwtConfig } from '../../config/jwt.js';
import type { JwtPayload, TokenPair } from '../types/auth.js';

export function generateAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.accessExpiry,
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  } as SignOptions);
}

export function generateRefreshToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign({ ...payload, type: 'refresh' }, jwtConfig.refreshSecret, {
    expiresIn: jwtConfig.refreshExpiry,
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  } as SignOptions);
}

export function generateTokenPair(userId: string, role?: string): TokenPair {
  const payload: Omit<JwtPayload, 'iat' | 'exp'> = { sub: userId, role: role as any };

  const access_token = generateAccessToken(payload);
  const refresh_token = generateRefreshToken(payload);

  // Calculate expiry in seconds (default 15 minutes)
  const expires_in = 15 * 60;

  return { access_token, refresh_token, expires_in };
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.secret, {
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  }) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.refreshSecret, {
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  }) as JwtPayload;
}
