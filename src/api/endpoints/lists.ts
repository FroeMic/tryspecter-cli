import { SpecterClient } from '../client.js';
import {
  Company,
  CompanySchema,
  CompanyList,
  CompanyListSchema,
  CompanyListDetail,
  CompanyListDetailSchema,
  Person,
  PersonSchema,
  PeopleList,
  PeopleListSchema,
  PeopleListDetail,
  PeopleListDetailSchema,
  CreateCompanyListParams,
  CreatePeopleListParams,
  ModifyListParams,
  PaginationOptions,
  CompanyListResultOptions,
  validate,
} from '../types.js';

export class ListEndpoints {
  constructor(private readonly client: SpecterClient) {}

  // =========================================================================
  // Company Lists
  // =========================================================================

  async getCompanyLists(): Promise<CompanyList[]> {
    const response = await this.client.get<unknown[]>('/lists/companies');
    return response.map((item) => validate(CompanyListSchema, item));
  }

  async createCompanyList(params: CreateCompanyListParams): Promise<string> {
    const response = await this.client.post<string>('/lists/companies', params);
    return response;
  }

  async getCompanyList(listId: string): Promise<CompanyListDetail> {
    const response = await this.client.get<unknown>(
      `/lists/companies/${listId}`
    );
    return validate(CompanyListDetailSchema, response);
  }

  async getCompanyListResults(
    listId: string,
    options: CompanyListResultOptions = {}
  ): Promise<Company[]> {
    const response = await this.client.get<unknown[]>(
      `/lists/companies/${listId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(CompanySchema, item));
  }

  async modifyCompanyList(
    listId: string,
    params: ModifyListParams
  ): Promise<void> {
    await this.client.patch(`/lists/companies/${listId}`, params);
  }

  async deleteCompanyList(listId: string): Promise<void> {
    await this.client.delete(`/lists/companies/${listId}`);
  }

  // =========================================================================
  // People Lists
  // =========================================================================

  async getPeopleLists(): Promise<PeopleList[]> {
    const response = await this.client.get<unknown[]>('/lists/people');
    return response.map((item) => validate(PeopleListSchema, item));
  }

  async createPeopleList(params: CreatePeopleListParams): Promise<string> {
    const response = await this.client.post<string>('/lists/people', params);
    return response;
  }

  async getPeopleList(listId: string): Promise<PeopleListDetail> {
    const response = await this.client.get<unknown>(`/lists/people/${listId}`);
    return validate(PeopleListDetailSchema, response);
  }

  async getPeopleListResults(
    listId: string,
    options: PaginationOptions = {}
  ): Promise<Person[]> {
    const response = await this.client.get<unknown[]>(
      `/lists/people/${listId}/results`,
      options as Record<string, unknown>
    );
    return response.map((item) => validate(PersonSchema, item));
  }

  async modifyPeopleList(
    listId: string,
    params: ModifyListParams
  ): Promise<void> {
    await this.client.patch(`/lists/people/${listId}`, params);
  }

  async deletePeopleList(listId: string): Promise<void> {
    await this.client.delete(`/lists/people/${listId}`);
  }
}
