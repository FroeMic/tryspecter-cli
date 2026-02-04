import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SearchEndpoints } from '../../../../src/api/endpoints/searches.js';
import { SpecterClient } from '../../../../src/api/client.js';

vi.mock('../../../../src/api/client.js');

describe('SearchEndpoints', () => {
  let client: SpecterClient;
  let endpoints: SearchEndpoints;

  beforeEach(() => {
    vi.resetAllMocks();
    client = new SpecterClient('test-key');
    endpoints = new SearchEndpoints(client);
  });

  describe('getAll', () => {
    it('should get all saved searches', async () => {
      const mockResponse = [
        {
          id: 12345,
          name: 'Test Search',
          is_global: false,
          query_id: 67890,
          product_type: 'company',
          full_count: 100,
        },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getAll();

      expect(client.get).toHaveBeenCalledWith('/searches');
      expect(result).toHaveLength(1);
    });
  });

  describe('delete', () => {
    it('should delete a search', async () => {
      vi.mocked(client.delete).mockResolvedValue(null);

      await endpoints.delete(12345);

      expect(client.delete).toHaveBeenCalledWith('/searches/12345');
    });
  });

  describe('Company Searches', () => {
    it('should get company search details', async () => {
      const mockResponse = {
        id: 12345,
        name: 'Fintech',
        is_global: true,
        query_id: 67890,
        product_type: 'company',
        full_count: 500,
        new_count: 25,
      };
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getCompanySearchDetails(12345);

      expect(client.get).toHaveBeenCalledWith('/searches/companies/12345');
      expect(result.full_count).toBe(500);
    });

    it('should get company search results', async () => {
      const mockResponse = [{ id: 'comp_1', organization_name: 'Test' }];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getCompanySearchResults(12345, {
        page: 0,
        limit: 50,
        new: true,
      });

      expect(client.get).toHaveBeenCalledWith('/searches/companies/12345/results', {
        page: 0,
        limit: 50,
        new: true,
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('People Searches', () => {
    it('should get people search results', async () => {
      const mockResponse = [
        { person_id: 'per_1', first_name: 'John', last_name: 'Doe', full_name: 'John Doe' },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getPeopleSearchResults(12345, { page: 0 });

      expect(client.get).toHaveBeenCalledWith('/searches/people/12345/results', { page: 0 });
      expect(result).toHaveLength(1);
    });
  });

  describe('Talent Searches', () => {
    it('should get talent search results', async () => {
      const mockResponse = [
        {
          talent_signal_id: 'tal_1',
          person_id: 'per_1',
          signal_date: '2025-01-01',
          signal_score: 8,
          first_name: 'John',
          last_name: 'Doe',
          full_name: 'John Doe',
        },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getTalentSearchResults(12345);

      expect(client.get).toHaveBeenCalledWith('/searches/talent/12345/results', {});
      expect(result).toHaveLength(1);
    });
  });

  describe('Investor Interest Searches', () => {
    it('should get investor interest search results', async () => {
      const mockResponse = [
        {
          signal_id: 'inv_1',
          signal_date: '2025-01-01',
          signal_score: 7,
          signal_type: 'Company',
          entity_id: 'comp_1',
        },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getInvestorInterestSearchResults(12345);

      expect(client.get).toHaveBeenCalledWith('/searches/investor-interest/12345/results', {});
      expect(result).toHaveLength(1);
    });
  });
});
