import { describe, it, expect } from 'vitest';
import {
  getPaginationParams,
  getPaginationMeta,
  parsePaginationQuery,
} from '../../shared/utils/pagination.js';

describe('Pagination Utilities', () => {
  describe('getPaginationParams', () => {
    it('should calculate offset correctly', () => {
      const result = getPaginationParams(1, 20);
      expect(result).toEqual({ offset: 0, limit: 20 });
    });

    it('should calculate offset for page 2', () => {
      const result = getPaginationParams(2, 20);
      expect(result).toEqual({ offset: 20, limit: 20 });
    });

    it('should normalize page to minimum 1', () => {
      const result = getPaginationParams(0, 20);
      expect(result).toEqual({ offset: 0, limit: 20 });
    });

    it('should normalize limit to maximum 100', () => {
      const result = getPaginationParams(1, 200);
      expect(result).toEqual({ offset: 0, limit: 100 });
    });

    it('should normalize limit to minimum 1', () => {
      const result = getPaginationParams(1, 0);
      expect(result).toEqual({ offset: 0, limit: 1 });
    });
  });

  describe('getPaginationMeta', () => {
    it('should calculate total pages correctly', () => {
      const meta = getPaginationMeta(100, 1, 20);
      expect(meta).toEqual({
        page: 1,
        limit: 20,
        total: 100,
        totalPages: 5,
      });
    });

    it('should round up total pages', () => {
      const meta = getPaginationMeta(45, 1, 20);
      expect(meta.totalPages).toBe(3);
    });

    it('should handle zero total', () => {
      const meta = getPaginationMeta(0, 1, 20);
      expect(meta.totalPages).toBe(0);
    });
  });

  describe('parsePaginationQuery', () => {
    it('should parse valid query params', () => {
      const result = parsePaginationQuery({ page: '2', limit: '50' });
      expect(result).toEqual({ page: 2, limit: 50 });
    });

    it('should use defaults for missing params', () => {
      const result = parsePaginationQuery({});
      expect(result).toEqual({ page: 1, limit: 20 });
    });

    it('should use defaults for invalid params', () => {
      const result = parsePaginationQuery({ page: 'abc', limit: 'xyz' });
      expect(result).toEqual({ page: 1, limit: 20 });
    });

    it('should clamp limit to maximum 100', () => {
      const result = parsePaginationQuery({ limit: '500' });
      expect(result.limit).toBe(100);
    });
  });
});
