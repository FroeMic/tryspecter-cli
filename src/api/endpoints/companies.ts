import { SpecterClient } from '../client.js';
import {
  Company,
  CompanySchema,
  CompanySearchResult,
  CompanySearchResultSchema,
  CompanyPerson,
  CompanyPersonSchema,
  EnrichCompanyParams,
  SimilarCompaniesOptions,
  CompanyPeopleOptions,
  validate,
} from '../types.js';

export class CompanyEndpoints {
  constructor(private readonly client: SpecterClient) {}

  /**
   * Enrich company data by providing an identifier.
   * Returns array of matching companies (domain may match aliases).
   */
  async enrich(params: EnrichCompanyParams): Promise<Company[]> {
    const response = await this.client.post<unknown[]>('/companies', params);
    return response.map((item) => validate(CompanySchema, item));
  }

  /**
   * Get detailed company information by Specter ID.
   */
  async getById(companyId: string): Promise<Company> {
    const response = await this.client.get<unknown>(`/companies/${companyId}`);
    return validate(CompanySchema, response);
  }

  /**
   * Find companies similar to a reference company.
   * Returns array of company IDs - use getById for full details.
   */
  async getSimilar(
    companyId: string,
    options: SimilarCompaniesOptions = {}
  ): Promise<string[]> {
    const response = await this.client.get<string[]>(
      `/companies/${companyId}/similar`,
      options as Record<string, unknown>
    );
    return response;
  }

  /**
   * Get team members of a company.
   */
  async getPeople(
    companyId: string,
    options: CompanyPeopleOptions = {}
  ): Promise<CompanyPerson[]> {
    const response = await this.client.get<unknown[]>(
      `/companies/${companyId}/people`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(CompanyPersonSchema, item));
  }

  /**
   * Search companies by name or domain.
   * Returns max 10 results.
   */
  async search(query: string): Promise<CompanySearchResult[]> {
    const response = await this.client.get<unknown[]>('/companies/search', {
      query,
    });
    return response.map((item) => validate(CompanySearchResultSchema, item));
  }
}
