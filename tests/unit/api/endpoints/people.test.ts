import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PeopleEndpoints } from '../../../../src/api/endpoints/people.js';
import { SpecterClient } from '../../../../src/api/client.js';

vi.mock('../../../../src/api/client.js');

describe('PeopleEndpoints', () => {
  let client: SpecterClient;
  let endpoints: PeopleEndpoints;

  beforeEach(() => {
    vi.resetAllMocks();
    client = new SpecterClient('test-key');
    endpoints = new PeopleEndpoints(client);
  });

  describe('enrich', () => {
    it('should call POST /people with linkedin_url', async () => {
      const mockResponse = {
        person_id: 'per_123',
        first_name: 'John',
        last_name: 'Smith',
        full_name: 'John Smith',
      };
      vi.mocked(client.post).mockResolvedValue(mockResponse);

      const result = await endpoints.enrich({
        linkedin_url: 'https://linkedin.com/in/john-smith',
      });

      expect(client.post).toHaveBeenCalledWith('/people', {
        linkedin_url: 'https://linkedin.com/in/john-smith',
      });
      expect(result).toHaveProperty('person_id', 'per_123');
    });

    it('should return queued status for 202 response', async () => {
      const mockResponse = { uuid: 'abc-123', status: 'queued' };
      vi.mocked(client.post).mockResolvedValue(mockResponse);

      const result = await endpoints.enrich({ linkedin_id: 'john-smith' });

      expect(result).toEqual({ uuid: 'abc-123', status: 'queued' });
    });
  });

  describe('getById', () => {
    it('should call GET /people/{id}', async () => {
      const mockResponse = {
        person_id: 'per_123',
        first_name: 'John',
        last_name: 'Smith',
        full_name: 'John Smith',
      };
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getById('per_123');

      expect(client.get).toHaveBeenCalledWith('/people/per_123');
      expect(result.person_id).toBe('per_123');
    });
  });

  describe('getEmail', () => {
    it('should call GET /people/{id}/email', async () => {
      const mockResponse = { email: 'john@example.com', type: 'professional' };
      vi.mocked(client.get).mockResolvedValue(mockResponse);

      const result = await endpoints.getEmail('per_123');

      expect(client.get).toHaveBeenCalledWith('/people/per_123/email', {});
      expect(result).toEqual({ email: 'john@example.com', type: 'professional' });
    });

    it('should pass type parameter', async () => {
      vi.mocked(client.get).mockResolvedValue({ email: 'john@gmail.com', type: 'personal' });

      await endpoints.getEmail('per_123', 'personal');

      expect(client.get).toHaveBeenCalledWith('/people/per_123/email', {
        type: 'personal',
      });
    });

    it('should return null for 204 response', async () => {
      vi.mocked(client.get).mockResolvedValue(null);

      const result = await endpoints.getEmail('per_123');

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should call POST /people/by-email', async () => {
      const mockResponse = {
        person_id: 'per_123',
        first_name: 'John',
        last_name: 'Smith',
        linkedin_url: 'https://linkedin.com/in/john',
        company_id: 'comp_456',
        score: 8,
      };
      vi.mocked(client.post).mockResolvedValue(mockResponse);

      const result = await endpoints.findByEmail('john@example.com');

      expect(client.post).toHaveBeenCalledWith('/people/by-email', {
        email: 'john@example.com',
      });
      expect(result?.person_id).toBe('per_123');
      expect(result?.score).toBe(8);
    });

    it('should return null for 204 response', async () => {
      vi.mocked(client.post).mockResolvedValue(null);

      const result = await endpoints.findByEmail('unknown@example.com');

      expect(result).toBeNull();
    });
  });
});
