import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { SpecterClient } from '../../../src/api/client.js';
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
} from '../../../src/api/errors.js';

vi.mock('axios');

describe('SpecterClient', () => {
  const mockAxiosInstance = {
    request: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    process.env.SPECTER_API_KEY = 'test-api-key';
    vi.mocked(axios.create).mockReturnValue(mockAxiosInstance as never);
  });

  afterEach(() => {
    delete process.env.SPECTER_API_KEY;
  });

  describe('constructor', () => {
    it('should create client with env API key', () => {
      new SpecterClient();

      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          baseURL: 'https://app.tryspecter.com/api/v1',
          headers: expect.objectContaining({
            'X-API-KEY': 'test-api-key',
          }),
        })
      );
    });

    it('should create client with override API key', () => {
      new SpecterClient('override-key');

      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-API-KEY': 'override-key',
          }),
        })
      );
    });
  });

  describe('get', () => {
    it('should make GET request with correct config', async () => {
      mockAxiosInstance.request.mockResolvedValue({ data: { id: '123' } });

      const client = new SpecterClient();
      const result = await client.get<{ id: string }>('/companies/123');

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/companies/123',
        params: undefined,
      });
      expect(result).toEqual({ id: '123' });
    });

    it('should pass query parameters', async () => {
      mockAxiosInstance.request.mockResolvedValue({ data: [] });

      const client = new SpecterClient();
      await client.get('/companies', { limit: 10, page: 0 });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'GET',
        url: '/companies',
        params: { limit: 10, page: 0 },
      });
    });
  });

  describe('post', () => {
    it('should make POST request with data', async () => {
      mockAxiosInstance.request.mockResolvedValue({ data: { id: 'new' } });

      const client = new SpecterClient();
      const result = await client.post('/companies', { domain: 'example.com' });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'POST',
        url: '/companies',
        data: { domain: 'example.com' },
      });
      expect(result).toEqual({ id: 'new' });
    });
  });

  describe('patch', () => {
    it('should make PATCH request with data', async () => {
      mockAxiosInstance.request.mockResolvedValue({ data: { updated: true } });

      const client = new SpecterClient();
      await client.patch('/lists/123', { add_ids: ['a', 'b'] });

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'PATCH',
        url: '/lists/123',
        data: { add_ids: ['a', 'b'] },
      });
    });
  });

  describe('delete', () => {
    it('should make DELETE request', async () => {
      mockAxiosInstance.request.mockResolvedValue({ data: null });

      const client = new SpecterClient();
      await client.delete('/lists/123');

      expect(mockAxiosInstance.request).toHaveBeenCalledWith({
        method: 'DELETE',
        url: '/lists/123',
      });
    });
  });

  describe('error handling', () => {
    it('should throw AuthenticationError for 401', async () => {
      mockAxiosInstance.request.mockRejectedValue({
        isAxiosError: true,
        response: {
          status: 401,
          data: { errorCode: 'API_KEY_MISSING', message: 'No API key' },
        },
      });

      const client = new SpecterClient();

      await expect(client.get('/test')).rejects.toThrow(AuthenticationError);
    });

    it('should throw NotFoundError for 404', async () => {
      mockAxiosInstance.request.mockRejectedValue({
        isAxiosError: true,
        response: {
          status: 404,
          data: { errorCode: 'NOT_FOUND', message: 'Not found' },
        },
      });

      const client = new SpecterClient();

      await expect(client.get('/test')).rejects.toThrow(NotFoundError);
    });

    it('should retry on 429 rate limit', async () => {
      mockAxiosInstance.request
        .mockRejectedValueOnce({
          isAxiosError: true,
          response: {
            status: 429,
            data: { errorCode: 'RATE_LIMITED', message: 'Too many requests' },
            headers: { 'x-ratelimit-reset': '0.1' },
          },
        })
        .mockResolvedValueOnce({ data: { success: true } });

      const client = new SpecterClient();
      const result = await client.get('/test');

      expect(mockAxiosInstance.request).toHaveBeenCalledTimes(2);
      expect(result).toEqual({ success: true });
    });

    it('should throw RateLimitError after max retries', async () => {
      mockAxiosInstance.request.mockRejectedValue({
        isAxiosError: true,
        response: {
          status: 429,
          data: { errorCode: 'RATE_LIMITED', message: 'Too many requests' },
          headers: { 'x-ratelimit-reset': '0.1' },
        },
      });

      const client = new SpecterClient();

      await expect(client.get('/test')).rejects.toThrow(RateLimitError);
      expect(mockAxiosInstance.request).toHaveBeenCalledTimes(3);
    });

    it('should handle network errors', async () => {
      mockAxiosInstance.request.mockRejectedValue({
        isAxiosError: true,
        message: 'Network Error',
      });

      const client = new SpecterClient();

      await expect(client.get('/test')).rejects.toThrow('Network Error');
    });
  });
});
