import { SpecterClient } from '../client.js';
import {
  Person,
  PersonSchema,
  PersonMatch,
  PersonMatchSchema,
  EmailResult,
  EmailResultSchema,
  EnrichmentQueued,
  EnrichmentQueuedSchema,
  EnrichPersonParams,
  validate,
} from '../types.js';

export class PeopleEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Enrich person data by providing a LinkedIn identifier.
   * Returns Person object or EnrichmentQueued if data is being collected.
   */
  async enrich(
    params: EnrichPersonParams
  ): Promise<Person | EnrichmentQueued> {
    const response = await this.client.post<unknown>('/people', params);

    // Check if it's a queued response (202)
    if (
      typeof response === 'object' &&
      response !== null &&
      'status' in response &&
      (response as { status: string }).status === 'queued'
    ) {
      return validate(EnrichmentQueuedSchema, response);
    }

    return validate(PersonSchema, response);
  }

  /**
   * Get detailed person information by Specter ID.
   */
  async getById(personId: string): Promise<Person> {
    const response = await this.client.get<unknown>(`/people/${personId}`);
    return validate(PersonSchema, response);
  }

  /**
   * Get a person's email address.
   * Returns null if person exists but no email is available (204).
   */
  async getEmail(
    personId: string,
    type?: 'professional' | 'personal'
  ): Promise<EmailResult | null> {
    const params: Record<string, string> = {};
    if (type) {
      params.type = type;
    }

    const response = await this.client.get<unknown | null>(
      `/people/${personId}/email`,
      params
    );

    if (response === null) {
      return null;
    }

    return validate(EmailResultSchema, response);
  }

  /**
   * Find a person by their email address.
   * Returns null if no match found (204).
   */
  async findByEmail(email: string): Promise<PersonMatch | null> {
    const response = await this.client.post<unknown | null>('/people/by-email', {
      email,
    });

    if (response === null) {
      return null;
    }

    return validate(PersonMatchSchema, response);
  }
}
