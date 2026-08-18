import { describe, it, expect } from 'vitest';
import { AppError } from '../../shared/utils/errors.js';

describe('AppError', () => {
  it('should create error with correct properties', () => {
    const error = new AppError(404, 'NOT_FOUND', 'Resource not found');

    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('Resource not found');
    expect(error.name).toBe('AppError');
  });

  it('should create notFound error', () => {
    const error = AppError.notFound('User');

    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('User não encontrado');
  });

  it('should create unauthorized error', () => {
    const error = AppError.unauthorized();

    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.message).toBe('Não autorizado');
  });

  it('should create forbidden error', () => {
    const error = AppError.forbidden();

    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('FORBIDDEN');
    expect(error.message).toBe('Sem permissão');
  });

  it('should create conflict error', () => {
    const error = AppError.conflict('Email already exists');

    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('CONFLICT');
    expect(error.message).toBe('Email already exists');
  });

  it('should create validation error with details', () => {
    const details = [{ field: 'email', message: 'Invalid email' }];
    const error = AppError.validation(details);

    expect(error.statusCode).toBe(422);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.details).toEqual(details);
  });

  it('should create internal error', () => {
    const error = AppError.internal();

    expect(error.statusCode).toBe(500);
    expect(error.code).toBe('INTERNAL_ERROR');
  });

  it('should create badRequest error', () => {
    const error = AppError.badRequest('Invalid input');

    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('BAD_REQUEST');
    expect(error.message).toBe('Invalid input');
  });

  it('should create tooManyRequests error', () => {
    const error = AppError.tooManyRequests();

    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('TOO_MANY_REQUESTS');
  });
});
