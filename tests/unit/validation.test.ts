import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { validate } from '../../shared/middleware/validate.js';
import { Request, Response, NextFunction } from 'express';

describe('Validation Middleware', () => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    age: z.coerce.number().int().min(0).max(150),
  });

  const createMockReq = (body: any): Request => ({ body } as Request);
  const createMockRes = (): Response => {
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    return res;
  };
  const createMockNext = (): NextFunction => jest.fn();

  it('should pass validation for valid data', () => {
    const req = createMockReq({ name: 'John', email: 'john@test.com', age: 30 });
    const res = createMockRes();
    const next = createMockNext();

    const middleware = validate(schema);
    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.body).toEqual({ name: 'John', email: 'john@test.com', age: 30 });
  });

  it('should return 422 for invalid data', () => {
    const req = createMockReq({ name: 'J', email: 'invalid', age: -1 });
    const res = createMockRes();
    const next = createMockNext();

    const middleware = validate(schema);
    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
        }),
      })
    );
  });

  it('should coerce string numbers to numbers', () => {
    const req = createMockReq({ name: 'John', email: 'john@test.com', age: '25' });
    const res = createMockRes();
    const next = createMockNext();

    const middleware = validate(schema);
    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.body.age).toBe(25);
  });
});
