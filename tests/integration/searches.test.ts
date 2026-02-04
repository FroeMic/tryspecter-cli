import { describe, it, expect, beforeAll } from 'vitest';
import { SpecterClient } from '../../src/api/client.js';
import { SearchEndpoints } from '../../src/api/endpoints/searches.js';

describe('SearchEndpoints Integration', () => {
  let client: SpecterClient;
  let endpoints: SearchEndpoints;

  beforeAll(() => {
    if (!process.env.SPECTER_API_KEY) {
      throw new Error('SPECTER_API_KEY is required for integration tests');
    }
    client = new SpecterClient();
    endpoints = new SearchEndpoints(client);
  });

  describe('getAll', () => {
    it('should list all saved searches', async () => {
      const results = await endpoints.getAll();

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);

      if (results.length > 0) {
        const firstSearch = results[0];
        expect(firstSearch).toHaveProperty('id');
        expect(firstSearch).toHaveProperty('name');
        expect(firstSearch).toHaveProperty('product_type');
        expect(firstSearch).toHaveProperty('full_count');
      }
    });
  });
});
