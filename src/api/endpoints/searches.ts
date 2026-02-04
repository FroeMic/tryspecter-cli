import { SpecterClient } from '../client.js';
import {
  Company,
  CompanySchema,
  Person,
  PersonSchema,
  SavedSearch,
  SavedSearchSchema,
  TalentSignal,
  TalentSignalSchema,
  InvestorInterestSignal,
  InvestorInterestSignalSchema,
  PaginationOptions,
  CompanySearchResultOptions,
  validate,
} from '../types.js';

export class SearchEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Get all saved searches accessible to the API key.
   */
  async getAll(): Promise<SavedSearch[]> {
    const response = await this.client.get<unknown[]>('/searches');
    return response.map((item) => validate(SavedSearchSchema, item));
  }

  /**
   * Permanently delete a saved search.
   */
  async delete(searchId: number): Promise<void> {
    await this.client.delete(`/searches/${searchId}`);
  }

  // =========================================================================
  // Company Searches
  // =========================================================================

  async getCompanySearchDetails(searchId: number): Promise<SavedSearch> {
    const response = await this.client.get<unknown>(
      `/searches/companies/${searchId}`
    );
    return validate(SavedSearchSchema, response);
  }

  async getCompanySearchResults(
    searchId: number,
    options: CompanySearchResultOptions = {}
  ): Promise<Company[]> {
    const response = await this.client.get<unknown[]>(
      `/searches/companies/${searchId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(CompanySchema, item));
  }

  // =========================================================================
  // People Searches
  // =========================================================================

  async getPeopleSearchDetails(searchId: number): Promise<SavedSearch> {
    const response = await this.client.get<unknown>(
      `/searches/people/${searchId}`
    );
    return validate(SavedSearchSchema, response);
  }

  async getPeopleSearchResults(
    searchId: number,
    options: PaginationOptions = {}
  ): Promise<Person[]> {
    const response = await this.client.get<unknown[]>(
      `/searches/people/${searchId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(PersonSchema, item));
  }

  // =========================================================================
  // Talent Searches
  // =========================================================================

  async getTalentSearchDetails(searchId: number): Promise<SavedSearch> {
    const response = await this.client.get<unknown>(
      `/searches/talent/${searchId}`
    );
    return validate(SavedSearchSchema, response);
  }

  async getTalentSearchResults(
    searchId: number,
    options: PaginationOptions = {}
  ): Promise<TalentSignal[]> {
    const response = await this.client.get<unknown[]>(
      `/searches/talent/${searchId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(TalentSignalSchema, item));
  }

  // =========================================================================
  // Investor Interest Searches
  // =========================================================================

  async getInvestorInterestSearchDetails(searchId: number): Promise<SavedSearch> {
    const response = await this.client.get<unknown>(
      `/searches/investor-interest/${searchId}`
    );
    return validate(SavedSearchSchema, response);
  }

  async getInvestorInterestSearchResults(
    searchId: number,
    options: PaginationOptions = {}
  ): Promise<InvestorInterestSignal[]> {
    const response = await this.client.get<unknown[]>(
      `/searches/investor-interest/${searchId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(InvestorInterestSignalSchema, item));
  }
}
