import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CompanyEndpoints } from '../../../../src/api/endpoints/companies.js';
import { SpecterClient } from '../../../../src/api/client.js';

vi.mock('../../../../src/api/client.js');

describe('CompanyEndpoints', () => {
  let client: SpecterClient;
  let endpoints: CompanyEndpoints;

  beforeEach(() => {
    vi.resetAllMocks();
    client = new SpecterClient('test-key');
    endpoints = new CompanyEndpoints(client);
  });

  describe('enrich', () => {
    it('should call POST /companies with domain', async () => {
      const mockResponse = [{ id: 'comp_123', organization_name: 'Test Co' }];
      vi.mocked(client.post).mockResolvedValue(mockResponse);

      const result = await endpoints.enrich({ domain: 'example.com' });

      expect(client.post).toHaveBeenCalledWith('/companies', {
        domain: 'example.com',
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('comp_123');
    });

    it('should call POST /companies with linkedin_url', async () => {
      const mockResponse = [{ id: 'comp_456', organization_name: 'LinkedIn Co' }];
      vi.mocked(client.post).mockResolvedValue(mockResponse);

      await endpoints.enrich({ linkedin_url: 'https://linkedin.com/company/test' });

      expect(client.post).toHaveBeenCalledWith('/companies', {
        linkedin_url: 'https://linkedin.com/company/test',
      });
    });
  });

  describe('getById', () => {
    it('should call GET /companies/{id}', async () => {
      const mockResponse = { id: 'comp_123', organization_name: 'Test Co' };
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getById('comp_123');

      expect(client.get).toHaveBeenCalledWith('/companies/comp_123');
      expect(result.id).toBe('comp_123');
    });
  });

  describe('getSimilar', () => {
    it('should call GET /companies/{id}/similar', async () => {
      const mockResponse = ['comp_456', 'comp_789'];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getSimilar('comp_123');

      expect(client.get).toHaveBeenCalledWith('/companies/comp_123/similar', {});
      expect(result).toEqual(['comp_456', 'comp_789']);
    });

    it('should pass growth_stage and limit options', async () => {
      vi.mocked(client.get).mockResolvedValue([]);

      await endpoints.getSimilar('comp_123', {
        growth_stage: ['seed', 'early'],
        limit: 50,
      });

      expect(client.get).toHaveBeenCalledWith('/companies/comp_123/similar', {
        growth_stage: ['seed', 'early'],
        limit: 50,
      });
    });
  });

  describe('getPeople', () => {
    it('should call GET /companies/{id}/people', async () => {
      const mockResponse = [
        { person_id: 'per_123', full_name: 'John Smith' },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getPeople('comp_123');

      expect(client.get).toHaveBeenCalledWith('/companies/comp_123/people', {});
      expect(result).toHaveLength(1);
    });

    it('should pass filter options', async () => {
      vi.mocked(client.get).mockResolvedValue([]);

      await endpoints.getPeople('comp_123', {
        founders: true,
        department: 'Engineering',
        page: 0,
        limit: 50,
      });

      expect(client.get).toHaveBeenCalledWith('/companies/comp_123/people', {
        founders: true,
        department: 'Engineering',
        page: 0,
        limit: 50,
      });
    });
  });

  describe('search', () => {
    it('should call GET /companies/search with query', async () => {
      const mockResponse = [
        { id: 'comp_123', name: 'Test', domain: 'test.com' },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.search('test company');

      expect(client.get).toHaveBeenCalledWith('/companies/search', {
        query: 'test company',
      });
      expect(result).toHaveLength(1);
    });
  });
});
