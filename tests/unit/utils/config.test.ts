import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getConfig } from '../../../src/utils/config.js';

describe('config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.SPECTER_API_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getConfig', () => {
    it('should return config when SPECTER_API_KEY is set', () => {
      process.env.SPECTER_API_KEY = 'test-api-key';

      const config = getConfig();

      expect(config.apiKey).toBe('test-api-key');
      expect(config.baseUrl).toBe('https://app.tryspecter.com/api/v1');
    });

    it('should throw error when API key is missing and no override provided', () => {
      expect(() => getConfig()).toThrow(
        'SPECTER_API_KEY environment variable is not set'
      );
    });

    it('should use override when provided', () => {
      process.env.SPECTER_API_KEY = 'env-key';

      const config = getConfig('override-key');

      expect(config.apiKey).toBe('override-key');
    });

    it('should use override even when env var is not set', () => {
      const config = getConfig('override-key');

      expect(config.apiKey).toBe('override-key');
    });

    it('should have correct base URL', () => {
      process.env.SPECTER_API_KEY = 'test-key';

      const config = getConfig();

      expect(config.baseUrl).toBe('https://app.tryspecter.com/api/v1');
    });
  });
});
