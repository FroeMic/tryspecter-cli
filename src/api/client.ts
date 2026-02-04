import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { getConfig } from '../utils/config.js';
import { parseApiError } from './errors.js';

const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 30000;

interface RateLimitHeaders {
  'x-ratelimit-limit'?: string;
  'x-ratelimit-remaining'?: string;
  'x-ratelimit-reset'?: string;
  'x-creditlimit-limit'?: string;
  'x-creditlimit-remaining'?: string;
  'x-creditlimit-reset'?: string;
}

export class SpecterClient {
  private readonly axios: AxiosInstance;

  constructor(apiKeyOverride?: string) {
    const config = getConfig(apiKeyOverride);

    this.axios = axios.create({
      baseURL: config.baseUrl,
      timeout: DEFAULT_TIMEOUT,
      headers: {
        'X-API-KEY': config.apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    return this.request<T>({
      method: 'GET',
      url: path,
      params,
    });
  }

  async post<T>(path: string, data?: unknown): Promise<T> {
    return this.request<T>({
      method: 'POST',
      url: path,
      data,
    });
  }

  async patch<T>(path: string, data?: unknown): Promise<T> {
    return this.request<T>({
      method: 'PATCH',
      url: path,
      data,
    });
  }

  async delete<T>(path: string): Promise<T> {
    return this.request<T>({
      method: 'DELETE',
      url: path,
    });
  }

  private async request<T>(
    config: AxiosRequestConfig,
    retryCount = 0
  ): Promise<T> {
    try {
      const response = await this.axios.request<T>(config);
      return response.data;
    } catch (error) {
      return this.handleError<T>(error, config, retryCount);
    }
  }

  private async handleError<T>(
    error: unknown,
    config: AxiosRequestConfig,
    retryCount: number
  ): Promise<T> {
    if (!this.isAxiosError(error)) {
      throw error;
    }

    // Network error (no response)
    if (!error.response) {
      throw new Error(error.message || 'Network error');
    }

    const { status, data, headers } = error.response;
    const rateLimitHeaders = headers as RateLimitHeaders;

    // Handle rate limiting with retry
    if (status === 429) {
      const errorCode = (data as { errorCode?: string })?.errorCode;

      // Don't retry for credit limit errors
      if (errorCode === 'OUT_OF_CREDITS') {
        const creditReset = parseFloat(
          rateLimitHeaders['x-creditlimit-reset'] ?? '0'
        );
        throw parseApiError(status, data, { creditReset });
      }

      // Retry for rate limit errors
      if (retryCount < MAX_RETRIES - 1) {
        const retryAfter = parseFloat(
          rateLimitHeaders['x-ratelimit-reset'] ?? '1'
        );
        await this.sleep(retryAfter * 1000);
        return this.request<T>(config, retryCount + 1);
      }

      const retryAfter = parseFloat(
        rateLimitHeaders['x-ratelimit-reset'] ?? '60'
      );
      throw parseApiError(status, data, { retryAfter });
    }

    throw parseApiError(status, data);
  }

  private isAxiosError(error: unknown): error is AxiosError {
    return (
      typeof error === 'object' &&
      error !== null &&
      'isAxiosError' in error &&
      (error as AxiosError).isAxiosError === true
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
