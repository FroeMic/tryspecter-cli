import { SpecterClient } from '../client.js';
import { EntityMatch, EntityMatchSchema, validate } from '../types.js';

export class EntityEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Extract company and investor entities from unstructured text.
   * @param text - Short passage up to 1,000 characters
   */
  async textSearch(text: string): Promise<EntityMatch[]> {
    const response = await this.client.post<unknown[]>('/entities/text-search', {
      text,
    });
    return response.map((item) => validate(EntityMatchSchema, item));
  }
}
