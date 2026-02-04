import { describe, it, expect, beforeAll } from 'vitest';
import { SpecterClient } from '../../src/api/client.js';
import { CompanyEndpoints } from '../../src/api/endpoints/companies.js';

describe('CompanyEndpoints Integration', () => {
  let client: SpecterClient;
  let endpoints: CompanyEndpoints;

  beforeAll(() => {
    if (!process.env.SPECTER_API_KEY) {
      throw new Error('SPECTER_API_KEY is required for integration tests');
    }
    client = new SpecterClient();
    endpoints = new CompanyEndpoints(client);
  });

  describe('search', () => {
    it('should search for companies by name', async () => {
      const results = await endpoints.search('specter');

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('id');
      expect(results[0]).toHaveProperty('name');
    });
  });

  describe('enrich', () => {
    it('should enrich company by domain', async () => {
      const results = await endpoints.enrich({ domain: 'tryspecter.com' });

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);

      const specter = results.find((c) => c.website?.domain === 'tryspecter.com');
      expect(specter).toBeDefined();
      expect(specter?.organization_name).toBeDefined();
    });
  });

  describe('getById', () => {
    it('should get company by ID', async () => {
      // First search to get a valid ID
      const searchResults = await endpoints.search('specter');
      expect(searchResults.length).toBeGreaterThan(0);

      const firstResult = searchResults[0];
      expect(firstResult).toBeDefined();

      const company = await endpoints.getById(firstResult!.id);

      expect(company).toBeDefined();
      expect(company.id).toBe(firstResult!.id);
      expect(company.organization_name).toBeDefined();
    });
  });

  describe('getPeople', () => {
    it('should get company people', async () => {
      // Use tryspecter.com company ID
      const searchResults = await endpoints.search('tryspecter');
      const specterCompany = searchResults.find((c) =>
        c.domain?.includes('tryspecter')
      );

      if (!specterCompany) {
        console.log('Skipping getPeople test - tryspecter.com not found');
        return;
      }

      const people = await endpoints.getPeople(specterCompany.id, {
        limit: 10,
      });

      expect(people).toBeDefined();
      expect(Array.isArray(people)).toBe(true);
    });
  });
});
