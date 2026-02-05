import { z } from 'zod';

// ============================================================================
// Error Response
// ============================================================================

export const ErrorResponseSchema = z.object({
  errorCode: z.string(),
  message: z.string(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

// ============================================================================
// Common Types
// ============================================================================

export const HqSchema = z.object({
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  region: z.string().optional(),
});

export type Hq = z.infer<typeof HqSchema>;

export const FundingSchema = z.object({
  total_raised_usd: z.number().optional(),
  last_round_amount_usd: z.number().optional(),
  last_round_date: z.string().optional(),
  last_round_type: z.string().optional(),
  valuation_usd: z.number().optional(),
});

export type Funding = z.infer<typeof FundingSchema>;

export const SocialsSchema = z.object({
  twitter_url: z.string().optional(),
  twitter_followers: z.number().optional(),
  facebook_url: z.string().optional(),
  facebook_followers: z.number().optional(),
  linkedin_url: z.string().optional(),
  linkedin_followers: z.number().optional(),
  instagram_url: z.string().optional(),
  instagram_followers: z.number().optional(),
  itunes_url: z.string().optional(),
  google_play_url: z.string().optional(),
  crunchbase_url: z.string().optional(),
});

export type Socials = z.infer<typeof SocialsSchema>;

// ============================================================================
// Company Types
// ============================================================================

export const CompanySearchResultSchema = z.object({
  id: z.string(),
  name: z.string(),
  domain: z.string().optional().nullable(),
  hq: HqSchema.optional().nullable(),
  tagline: z.string().optional().nullable(),
  founded_year: z.number().optional().nullable(),
});

export type CompanySearchResult = z.infer<typeof CompanySearchResultSchema>;

export const CompanyPersonSchema = z.object({
  person_id: z.string(),
  full_name: z.string(),
  title: z.string().optional(),
  is_founder: z.boolean().optional(),
  departments: z.array(z.string()).optional(),
  seniority: z.string().optional(),
});

export type CompanyPerson = z.infer<typeof CompanyPersonSchema>;

export const FounderInfoSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
  department: z.string().optional(),
  specter_person_id: z.string().optional(),
});

export type FounderInfo = z.infer<typeof FounderInfoSchema>;

export const WebsiteSchema = z.object({
  domain: z.string().optional(),
  url: z.string().optional(),
  aliases: z.array(z.string()).optional(),
});

export const ContactSchema = z.object({
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
});

export const WebMetricsSchema = z.object({
  monthly_visits: z.number().optional(),
  bounce_rate: z.number().optional(),
  traffic_sources: z.record(z.unknown()).optional(),
  rankings: z.record(z.unknown()).optional(),
});

export const NewsItemSchema = z.object({
  title: z.string().optional(),
  date: z.string().optional(),
  publisher: z.string().optional(),
  url: z.string().optional(),
});

export const ReviewsSchema = z.object({
  g2_rating: z.number().optional(),
  trustpilot_rating: z.number().optional(),
  chrome_extension_rating: z.number().optional(),
});

export const AcquisitionSchema = z.object({
  acquirer: z.string().optional(),
  date: z.string().optional(),
  amount_usd: z.number().optional(),
});

export const IpoSchema = z.union([
  z.object({
    date: z.string().optional().nullable(),
    exchange: z.string().optional().nullable(),
    symbol: z.string().optional().nullable(),
    price_usd: z.number().optional().nullable(),
  }),
  z.array(z.unknown()), // API sometimes returns empty array
]);

export const CompanySchema = z.object({
  // Core
  id: z.string(),
  organization_name: z.string(),
  organization_rank: z.number().optional().nullable(),
  organization_name_aliases: z.array(z.string()).optional().nullable(),
  primary_role: z.string().optional().nullable(),
  roles: z.array(z.string()).optional().nullable(),

  // Business Info
  description: z.string().optional().nullable(),
  tagline: z.string().optional().nullable(),
  customer_profile: z.string().optional().nullable(),
  customer_focus: z.string().optional().nullable(),
  industries: z.array(z.string()).optional().nullable(),
  sub_industries: z.array(z.string()).optional().nullable(),
  tags: z.array(z.string()).optional().nullable(),
  operating_status: z.string().optional().nullable(),

  // Financial & Growth
  founded_year: z.number().optional().nullable(),
  employee_count: z.number().optional().nullable(),
  employee_count_range: z.string().optional().nullable(),
  revenue_estimate_usd: z.number().optional().nullable(),
  funding: FundingSchema.optional().nullable(),
  growth_stage: z.string().optional().nullable(),

  // Acquisition/IPO
  acquisition: AcquisitionSchema.optional().nullable(),
  ipo: IpoSchema.optional().nullable(),

  // People & Investors
  founder_info: z.array(FounderInfoSchema).optional().nullable(),
  founders_info: z.array(FounderInfoSchema).optional().nullable(),
  investors: z.array(z.string()).optional().nullable(),
  investor_count: z.number().optional().nullable(),
  founder_count: z.number().optional().nullable(),

  // IP
  patent_count: z.number().optional().nullable(),
  trademark_count: z.number().optional().nullable(),

  // Operations
  website: WebsiteSchema.optional().nullable(),
  hq: HqSchema.optional().nullable(),
  contact: ContactSchema.optional().nullable(),
  regions: z.array(z.string()).optional().nullable(),
  technologies: z.array(z.string()).optional().nullable(),

  // Traction - API returns complex objects
  web: WebMetricsSchema.optional().nullable(),
  traction_metrics: z.record(z.unknown()).optional().nullable(),
  traction_highlights: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  reported_clients: z.array(z.string()).optional().nullable(),
  highlights: z.array(z.string()).optional().nullable(),
  new_highlights: z.array(z.string()).optional().nullable(),

  // Social & Reviews
  socials: SocialsSchema.optional().nullable(),
  reviews: ReviewsSchema.optional().nullable(),
  news: z.array(NewsItemSchema).optional().nullable(),
  awards: z.array(z.string()).optional().nullable(),

  // Administrative
  last_updated: z.string().optional().nullable(),
  certification: z.array(z.string()).optional().nullable(),
  specter_strategic_signal_ids: z.array(z.string()).optional().nullable(),
  it_spend: z.number().optional().nullable(),
}).passthrough();

export type Company = z.infer<typeof CompanySchema>;

// ============================================================================
// Person Types
// ============================================================================

export const ExperienceSchema = z.object({
  company_name: z.string(),
  company_id: z.string().optional(),
  company_website: z.string().optional(),
  title: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  description: z.string().optional(),
  is_current: z.boolean().optional(),
});

export type Experience = z.infer<typeof ExperienceSchema>;

export const EducationSchema = z.object({
  institution: z.string().optional(),
  degree: z.string().optional(),
  field_of_study: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

export type Education = z.infer<typeof EducationSchema>;

export const LanguageSchema = z.object({
  language: z.string(),
  proficiency: z.string().optional(),
});

export type Language = z.infer<typeof LanguageSchema>;

export const PersonSchema = z.object({
  // Identifiers
  person_id: z.string(),
  talent_signal_ids: z.array(z.string()).optional(),
  investor_signal_ids: z.array(z.string()).optional(),

  // Profile
  first_name: z.string(),
  last_name: z.string(),
  full_name: z.string(),
  profile_picture_url: z.string().optional(),
  about: z.string().optional(),
  tagline: z.string().optional(),

  // Social URLs
  linkedin_url: z.string().optional(),
  linkedin_num_id: z.number().optional(),
  linkedin_urn: z.number().optional(),
  twitter_url: z.string().optional(),
  github_url: z.string().optional(),

  // Location
  location: z.string().optional(),
  region: z.string().optional(),

  // Professional
  level_of_seniority: z.string().optional(),
  years_of_experience: z.number().optional(),
  current_position_title: z.string().optional(),
  current_position_company_name: z.string().optional(),
  current_position_company_website: z.string().optional(),
  past_position_title: z.string().optional(),
  past_position_company_name: z.string().optional(),
  past_position_company_website: z.string().optional(),
  current_tenure: z.number().optional(),
  average_tenure: z.number().optional(),

  // Experience & Education
  experience: z.array(ExperienceSchema).optional(),
  education: z.array(EducationSchema).optional(),
  education_level: z.string().optional(),

  // Skills & Languages
  skills: z.array(z.string()).optional(),
  languages: z.array(LanguageSchema).optional(),

  // Engagement
  linkedin_followers: z.number().optional(),
  linkedin_connections: z.number().optional(),

  // Metadata
  highlights: z.array(z.string()).optional(),
  last_updated: z.string().optional(),
});

export type Person = z.infer<typeof PersonSchema>;

export const PersonMatchSchema = z.object({
  person_id: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  linkedin_url: z.string().optional(),
  company_id: z.string().optional(),
  score: z.number(),
});

export type PersonMatch = z.infer<typeof PersonMatchSchema>;

export const EmailResultSchema = z.object({
  email: z.string(),
  type: z.enum(['professional', 'personal']),
});

export type EmailResult = z.infer<typeof EmailResultSchema>;

export const EnrichmentQueuedSchema = z.object({
  uuid: z.string(),
  status: z.literal('queued'),
});

export type EnrichmentQueued = z.infer<typeof EnrichmentQueuedSchema>;

// ============================================================================
// List Types
// ============================================================================

export const CompanyListSchema = z.object({
  id: z.string(),
  name: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  is_global: z.boolean(),
  company_count: z.number(),
  shared_with: z.array(z.string()).optional(),
});

export type CompanyList = z.infer<typeof CompanyListSchema>;

export const PeopleListSchema = z.object({
  id: z.string(),
  name: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  is_global: z.boolean(),
  people_count: z.number(),
  shared_with: z.array(z.string()).optional(),
});

export type PeopleList = z.infer<typeof PeopleListSchema>;

export const CompanyListDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  companies: z.array(
    z.object({
      company_id: z.string(),
      created_at: z.string(),
    })
  ),
});

export type CompanyListDetail = z.infer<typeof CompanyListDetailSchema>;

export const PeopleListDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  people: z.array(
    z.object({
      person_id: z.string(),
      created_at: z.string(),
    })
  ),
});

export type PeopleListDetail = z.infer<typeof PeopleListDetailSchema>;

// ============================================================================
// Search Types
// ============================================================================

export const SavedSearchSchema = z.object({
  id: z.number(),
  name: z.string(),
  is_global: z.boolean(),
  query_id: z.number(),
  product_type: z.enum(['company', 'investors', 'people', 'talent']),
  full_count: z.number(),
  new_count: z.number().optional(),
  new_funding_highlights_count: z.number().optional(),
  new_growth_highlights_count: z.number().optional(),
});

export type SavedSearch = z.infer<typeof SavedSearchSchema>;

// ============================================================================
// Signal Types
// ============================================================================

export const TalentSignalSchema = z.object({
  // Signal Identification
  talent_signal_id: z.string(),
  person_id: z.string(),
  signal_date: z.string(),

  // Signal Metrics
  signal_score: z.number(),
  signal_type: z.string().optional(),
  signal_status: z.string().optional(),
  out_of_stealth_advantage: z.boolean().optional(),
  announcement_delay_months: z.number().optional(),
  talent_last_signal: z.string().optional(),

  // New Position
  new_position_title: z.string().optional(),
  new_position_company_id: z.string().optional(),
  new_position_company_name: z.string().optional(),
  new_position_company_website: z.string().optional(),
  new_position_company_tagline: z.string().optional(),

  // Past Position
  past_position_title: z.string().optional(),
  past_position_company_id: z.string().optional(),
  past_position_company_name: z.string().optional(),
  past_position_company_website: z.string().optional(),

  // Tenure
  current_tenure: z.number().optional(),
  average_tenure: z.number().optional(),

  // Person Profile
  first_name: z.string(),
  last_name: z.string(),
  full_name: z.string(),
  profile_picture_url: z.string().optional(),
  linkedin_url: z.string().optional(),
  twitter_url: z.string().optional(),
  github_url: z.string().optional(),
  about: z.string().optional(),
  tagline: z.string().optional(),
  location: z.string().optional(),
  region: z.string().optional(),

  // Professional
  level_of_seniority: z.string().optional(),
  years_of_experience: z.number().optional(),
  education_level: z.string().optional(),

  // Background
  experience: z.array(ExperienceSchema).optional(),
  education: z.array(EducationSchema).optional(),
  skills: z.array(z.string()).optional(),
  languages: z.array(LanguageSchema).optional(),

  // Engagement
  highlights: z.array(z.string()).optional(),
  linkedin_followers: z.number().optional(),
  linkedin_connections: z.number().optional(),
});

export type TalentSignal = z.infer<typeof TalentSignalSchema>;

export const InvestorInterestSignalSchema = z.object({
  signal_id: z.string(),
  signal_date: z.string(),
  signal_score: z.number(),
  signal_type: z.enum(['Company', 'Talent']),
  source_types: z.array(z.string()).optional(),
  signal_total_funding_usd: z.number().optional(),
  signal_last_funding_usd: z.number().optional(),
  signal_last_funding_date: z.string().optional(),
  signal_investors: z.array(z.object({ name: z.string() })).optional(),
  entity_id: z.string(),
  company: CompanySchema.optional(),
  person: PersonSchema.optional(),
});

export type InvestorInterestSignal = z.infer<typeof InvestorInterestSignalSchema>;

// ============================================================================
// Entity Types
// ============================================================================

export const EntityMatchSchema = z.object({
  source_name: z.string(),
  entity_id: z.string(),
  entity_type: z.enum(['company', 'investor']),
  context: z.enum(['primary', 'active', 'passive']),
});

export type EntityMatch = z.infer<typeof EntityMatchSchema>;

// ============================================================================
// Request/Response Types
// ============================================================================

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface CompanySearchResultOptions extends PaginationOptions {
  new?: boolean;
  newGrowthHighlights?: boolean;
  newFundingHighlights?: boolean;
}

export interface CompanyListResultOptions extends PaginationOptions {
  newGrowthHighlights?: boolean;
  newFundingHighlights?: boolean;
}

export interface EnrichCompanyParams {
  website_url?: string;
  domain?: string;
  linkedin_url?: string;
  linkedin_id?: string;
  crunchbase_url?: string;
}

export interface EnrichPersonParams {
  linkedin_url?: string;
  linkedin_id?: string;
  linkedin_num_id?: number;
  linkedin_urn?: number;
}

export interface SimilarCompaniesOptions {
  growth_stage?: string[];
  limit?: number;
}

export interface CompanyPeopleOptions extends PaginationOptions {
  founders?: boolean;
  ceo?: boolean;
  department?: string;
}

export interface CreateCompanyListParams {
  name: string;
  company_ids?: string[];
  is_public?: boolean;
}

export interface CreatePeopleListParams {
  name: string;
  people_ids?: string[];
  is_public?: boolean;
}

export interface ModifyListParams {
  add_ids?: string[];
  delete_ids?: string[];
}

// ============================================================================
// Validation Helper
// ============================================================================

export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join(', ');
      throw new Error(`Validation error: ${issues}`);
    }
    throw error;
  }
}
