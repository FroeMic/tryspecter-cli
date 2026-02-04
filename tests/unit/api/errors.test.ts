import { describe, it, expect } from 'vitest';
import {
  SpecterApiError,
  RateLimitError,
  CreditLimitError,
  NotFoundError,
  AuthenticationError,
  ValidationError,
  parseApiError,
} from '../../../src/api/errors.js';

describe('errors', () => {
  describe('SpecterApiError', () => {
    it('should create an API error with all properties', () => {
      const error = new SpecterApiError(500, 'INTERNAL_ERROR', 'Something went wrong');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(500);
      expect(error.errorCode).toBe('INTERNAL_ERROR');
      expect(error.message).toBe('Something went wrong');
      expect(error.name).toBe('SpecterApiError');
    });
  });

  describe('RateLimitError', () => {
    it('should create a rate limit error with retry info', () => {
      const error = new RateLimitError('Rate limit exceeded', 60);

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(429);
      expect(error.errorCode).toBe('RATE_LIMITED');
      expect(error.retryAfter).toBe(60);
      expect(error.name).toBe('RateLimitError');
    });
  });

  describe('CreditLimitError', () => {
    it('should create a credit limit error with reset time', () => {
      const error = new CreditLimitError('Out of credits', 3600);

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(429);
      expect(error.errorCode).toBe('OUT_OF_CREDITS');
      expect(error.resetTime).toBe(3600);
      expect(error.name).toBe('CreditLimitError');
    });
  });

  describe('NotFoundError', () => {
    it('should create a not found error', () => {
      const error = new NotFoundError('Company not found');

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(404);
      expect(error.errorCode).toBe('NOT_FOUND');
      expect(error.name).toBe('NotFoundError');
    });
  });

  describe('AuthenticationError', () => {
    it('should create an authentication error for 401', () => {
      const error = new AuthenticationError('Invalid API key', 'API_KEY_NOT_VALID');

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(401);
      expect(error.errorCode).toBe('API_KEY_NOT_VALID');
      expect(error.name).toBe('AuthenticationError');
    });
  });

  describe('ValidationError', () => {
    it('should create a validation error', () => {
      const error = new ValidationError('Invalid request body');

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(422);
      expect(error.errorCode).toBe('VALIDATION_ERROR');
      expect(error.name).toBe('ValidationError');
    });
  });

  describe('parseApiError', () => {
    it('should parse 401 as AuthenticationError', () => {
      const error = parseApiError(401, {
        errorCode: 'API_KEY_MISSING',
        message: 'No API Key was presented',
      });

      expect(error).toBeInstanceOf(AuthenticationError);
      expect(error.errorCode).toBe('API_KEY_MISSING');
    });

    it('should parse 403 as AuthenticationError', () => {
      const error = parseApiError(403, {
        errorCode: 'NOT_PERMITTED',
        message: 'Insufficient permissions',
      });

      expect(error).toBeInstanceOf(AuthenticationError);
      expect(error.statusCode).toBe(403);
    });

    it('should parse 404 as NotFoundError', () => {
      const error = parseApiError(404, {
        errorCode: 'NOT_FOUND',
        message: 'Resource not found',
      });

      expect(error).toBeInstanceOf(NotFoundError);
    });

    it('should parse 422 as ValidationError', () => {
      const error = parseApiError(422, {
        errorCode: 'VALIDATION_ERROR',
        message: 'Invalid input',
      });

      expect(error).toBeInstanceOf(ValidationError);
    });

    it('should parse 429 with RATE_LIMITED as RateLimitError', () => {
      const error = parseApiError(
        429,
        { errorCode: 'RATE_LIMITED', message: 'Too many requests' },
        { retryAfter: 1 }
      );

      expect(error).toBeInstanceOf(RateLimitError);
      expect((error as RateLimitError).retryAfter).toBe(1);
    });

    it('should parse 429 with OUT_OF_CREDITS as CreditLimitError', () => {
      const error = parseApiError(
        429,
        { errorCode: 'OUT_OF_CREDITS', message: 'Credit limit exceeded' },
        { creditReset: 3600 }
      );

      expect(error).toBeInstanceOf(CreditLimitError);
      expect((error as CreditLimitError).resetTime).toBe(3600);
    });

    it('should parse unknown status as generic SpecterApiError', () => {
      const error = parseApiError(500, {
        errorCode: 'INTERNAL_ERROR',
        message: 'Server error',
      });

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.statusCode).toBe(500);
    });

    it('should handle malformed error response', () => {
      const error = parseApiError(500, 'Not JSON');

      expect(error).toBeInstanceOf(SpecterApiError);
      expect(error.message).toContain('Unknown error');
    });

    it('should handle null error response', () => {
      const error = parseApiError(500, null);

      expect(error).toBeInstanceOf(SpecterApiError);
    });
  });
});
