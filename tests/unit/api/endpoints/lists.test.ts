import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ListEndpoints } from '../../../../src/api/endpoints/lists.js';
import { SpecterClient } from '../../../../src/api/client.js';

vi.mock('../../../../src/api/client.js');

describe('ListEndpoints', () => {
  let client: SpecterClient;
  let endpoints: ListEndpoints;

  beforeEach(() => {
    vi.resetAllMocks();
    client = new SpecterClient('test-key');
    endpoints = new ListEndpoints(client);
  });

  describe('Company Lists', () => {
    it('should get all company lists', async () => {
      const mockResponse = [
        {
          id: 'uuid-123',
          name: 'Test List',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-02T00:00:00Z',
          is_global: false,
          company_count: 10,
          shared_with: [],
        },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getCompanyLists();

      expect(client.get).toHaveBeenCalledWith('/lists/companies');
      expect(result).toHaveLength(1);
    });

    it('should create company list', async () => {
      vi.mocked(client.post).mockResolvedValue('uuid-new');

      const result = await endpoints.createCompanyList({
        name: 'New List',
        company_ids: ['comp_1'],
        is_public: true,
      });

      expect(client.post).toHaveBeenCalledWith('/lists/companies', {
        name: 'New List',
        company_ids: ['comp_1'],
        is_public: true,
      });
      expect(result).toBe('uuid-new');
    });

    it('should get company list by id', async () => {
      const mockResponse = {
        id: 'uuid-123',
        name: 'Test',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-02T00:00:00Z',
        companies: [{ company_id: 'comp_1', created_at: '2025-01-01T00:00:00Z' }],
      };
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getCompanyList('uuid-123');

      expect(client.get).toHaveBeenCalledWith('/lists/companies/uuid-123');
      expect(result.id).toBe('uuid-123');
    });

    it('should get company list results', async () => {
      const mockResponse = [{ id: 'comp_1', organization_name: 'Test Co' }];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getCompanyListResults('uuid-123', {
        page: 0,
        limit: 50,
      });

      expect(client.get).toHaveBeenCalledWith('/lists/companies/uuid-123/results', {
        page: 0,
        limit: 50,
      });
      expect(result).toHaveLength(1);
    });

    it('should modify company list', async () => {
      vi.mocked(client.patch).mockResolvedValue({});

      await endpoints.modifyCompanyList('uuid-123', {
        add_ids: ['comp_new'],
        delete_ids: ['comp_old'],
      });

      expect(client.patch).toHaveBeenCalledWith('/lists/companies/uuid-123', {
        add_ids: ['comp_new'],
        delete_ids: ['comp_old'],
      });
    });

    it('should delete company list', async () => {
      vi.mocked(client.delete).mockResolvedValue(null);

      await endpoints.deleteCompanyList('uuid-123');

      expect(client.delete).toHaveBeenCalledWith('/lists/companies/uuid-123');
    });
  });

  describe('People Lists', () => {
    it('should get all people lists', async () => {
      const mockResponse = [
        {
          id: 'uuid-456',
          name: 'People List',
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-01-02T00:00:00Z',
          is_global: false,
          people_count: 5,
          shared_with: [],
        },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getPeopleLists();

      expect(client.get).toHaveBeenCalledWith('/lists/people');
      expect(result).toHaveLength(1);
    });

    it('should create people list', async () => {
      vi.mocked(client.post).mockResolvedValue('uuid-new');

      const result = await endpoints.createPeopleList({
        name: 'New People List',
        people_ids: ['per_1'],
      });

      expect(client.post).toHaveBeenCalledWith('/lists/people', {
        name: 'New People List',
        people_ids: ['per_1'],
      });
      expect(result).toBe('uuid-new');
    });

    it('should get people list results', async () => {
      const mockResponse = [
        { person_id: 'per_1', first_name: 'John', last_name: 'Doe', full_name: 'John Doe' },
      ];
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getPeopleListResults('uuid-456', { page: 0 });

      expect(client.get).toHaveBeenCalledWith('/lists/people/uuid-456/results', { page: 0 });
      expect(result).toHaveLength(1);
    });
  });
});
