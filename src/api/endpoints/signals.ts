import { SpecterClient } from '../client.js';
import {
  TalentSignal,
  TalentSignalSchema,
  InvestorInterestSignal,
  InvestorInterestSignalSchema,
  validate,
} from '../types.js';

export class TalentEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Get detailed talent signal by ID.
   */
  async getById(signalId: string): Promise<TalentSignal> {
    const response = await this.client.get<unknown>(`/talent/${signalId}`);
    return validate(TalentSignalSchema, response);
  }
}

export class InvestorInterestEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Get detailed investor interest signal by ID.
   */
  async getById(signalId: string): Promise<InvestorInterestSignal> {
    const response = await this.client.get<unknown>(
      `/investor-interest/${signalId}`
    );
    return validate(InvestorInterestSignalSchema, response);
  }
}
