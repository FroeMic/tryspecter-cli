import { describe, it, expect } from 'vitest';
import {
  CompanySchema,
  CompanySearchResultSchema,
  PersonSchema,
  PersonMatchSchema,
  EmailResultSchema,
  CompanyListSchema,
  PeopleListSchema,
  SavedSearchSchema,
  TalentSignalSchema,
  InvestorInterestSignalSchema,
  EntityMatchSchema,
  CompanyPersonSchema,
  ErrorResponseSchema,
} from '../../../src/api/types.js';

describe('types', () => {
  describe('ErrorResponseSchema', () => {
    it('should validate error response', () => {
      const data = {
        errorCode: 'API_KEY_MISSING',
        message: 'No API Key was presented',
      };

      const result = ErrorResponseSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('CompanySearchResultSchema', () => {
    it('should validate company search result', () => {
      const data = {
        id: 'comp_abc123',
        name: 'Specter',
        domain: 'tryspecter.com',
        hq: {
          city: 'San Francisco',
          state: 'California',
          country: 'United States',
          region: 'North America',
        },
        tagline: 'Data intelligence platform',
        founded_year: 2020,
      };

      const result = CompanySearchResultSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should allow optional fields', () => {
      const data = {
        id: 'comp_abc123',
        name: 'Specter',
      };

      const result = CompanySearchResultSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('CompanyPersonSchema', () => {
    it('should validate company person', () => {
      const data = {
        person_id: 'per_abc123',
        full_name: 'John Smith',
        title: 'CTO',
        is_founder: true,
        departments: ['Engineering', 'Senior Leadership'],
        seniority: 'Executive Level',
      };

      const result = CompanyPersonSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('PersonMatchSchema', () => {
    it('should validate person match from by-email', () => {
      const data = {
        person_id: 'per_abc123',
        first_name: 'John',
        last_name: 'Smith',
        linkedin_url: 'https://linkedin.com/in/john-smith',
        company_id: 'comp_xyz789',
        score: 8,
      };

      const result = PersonMatchSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('EmailResultSchema', () => {
    it('should validate email result', () => {
      const data = {
        email: 'john@example.com',
        type: 'professional',
      };

      const result = EmailResultSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate personal email type', () => {
      const data = {
        email: 'john@gmail.com',
        type: 'personal',
      };

      const result = EmailResultSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('CompanyListSchema', () => {
    it('should validate company list', () => {
      const data = {
        id: 'a1d2434c-e089-480a-8a27-9909d2f558b4',
        name: 'Target Companies',
        created_at: '2025-01-15T10:30:00Z',
        updated_at: '2025-01-20T14:45:00Z',
        is_global: false,
        company_count: 150,
        shared_with: ['user_id_1'],
      };

      const result = CompanyListSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate company list without shared_with field', () => {
      const data = {
        id: 'a1d2434c-e089-480a-8a27-9909d2f558b4',
        name: 'Target Companies',
        created_at: '2025-01-15T10:30:00Z',
        updated_at: '2025-01-20T14:45:00Z',
        is_global: false,
        company_count: 150,
      };

      const result = CompanyListSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('PeopleListSchema', () => {
    it('should validate people list', () => {
      const data = {
        id: 'b2e3545d-f190-591b-9b38-0010e3g669c5',
        name: 'Key Contacts',
        created_at: '2025-01-15T10:30:00Z',
        updated_at: '2025-01-20T14:45:00Z',
        is_global: false,
        people_count: 75,
        shared_with: [],
      };

      const result = PeopleListSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate people list without shared_with field', () => {
      const data = {
        id: 'b2e3545d-f190-591b-9b38-0010e3g669c5',
        name: 'Key Contacts',
        created_at: '2025-01-15T10:30:00Z',
        updated_at: '2025-01-20T14:45:00Z',
        is_global: false,
        people_count: 75,
      };

      const result = PeopleListSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('SavedSearchSchema', () => {
    it('should validate saved search', () => {
      const data = {
        id: 12345,
        name: 'Series A Fintech',
        is_global: false,
        query_id: 67890,
        product_type: 'company',
        full_count: 1500,
      };

      const result = SavedSearchSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate with optional new_count fields', () => {
      const data = {
        id: 12345,
        name: 'Series A Fintech',
        is_global: true,
        query_id: 67890,
        product_type: 'company',
        full_count: 1500,
        new_count: 25,
        new_funding_highlights_count: 10,
        new_growth_highlights_count: 15,
      };

      const result = SavedSearchSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('EntityMatchSchema', () => {
    it('should validate entity match', () => {
      const data = {
        source_name: 'sequoia capital',
        entity_id: 'inv_84f563826c689ceb42aff52a',
        entity_type: 'investor',
        context: 'primary',
      };

      const result = EntityMatchSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate company entity', () => {
      const data = {
        source_name: 'stripe',
        entity_id: 'comp_abc123',
        entity_type: 'company',
        context: 'active',
      };

      const result = EntityMatchSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('CompanySchema', () => {
    it('should validate minimal company', () => {
      const data = {
        id: 'comp_abc123',
        organization_name: 'Specter',
      };

      const result = CompanySchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate company with funding info', () => {
      const data = {
        id: 'comp_abc123',
        organization_name: 'Specter',
        funding: {
          total_raised_usd: 10000000,
          last_round_amount_usd: 5000000,
          last_round_date: '2024-06-15',
          last_round_type: 'Series A',
        },
      };

      const result = CompanySchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('PersonSchema', () => {
    it('should validate minimal person', () => {
      const data = {
        person_id: 'per_abc123',
        first_name: 'John',
        last_name: 'Smith',
        full_name: 'John Smith',
      };

      const result = PersonSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate person with experience', () => {
      const data = {
        person_id: 'per_abc123',
        first_name: 'John',
        last_name: 'Smith',
        full_name: 'John Smith',
        experience: [
          {
            company_name: 'Specter',
            title: 'CTO',
            start_date: '2022-01-01',
            is_current: true,
          },
        ],
      };

      const result = PersonSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('TalentSignalSchema', () => {
    it('should validate talent signal', () => {
      const data = {
        talent_signal_id: 'tal_abc123',
        person_id: 'per_xyz789',
        signal_date: '2025-01-15',
        signal_score: 8,
        signal_type: 'job_change',
        new_position_title: 'CTO',
        new_position_company_name: 'NewCo',
        first_name: 'John',
        last_name: 'Smith',
        full_name: 'John Smith',
      };

      const result = TalentSignalSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('InvestorInterestSignalSchema', () => {
    it('should validate investor interest signal', () => {
      const data = {
        signal_id: 'inv_abc123',
        signal_date: '2025-01-15',
        signal_score: 7,
        signal_type: 'Company',
        entity_id: 'comp_xyz789',
      };

      const result = InvestorInterestSignalSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });
});
