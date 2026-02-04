# Signals API Reference

Specter provides two types of proprietary signals:
- **Talent Signals**: Track career movements and hiring patterns
- **Investor Interest Signals**: Track investor activity and interest

---

## Talent Signals

### GET /talent/{talentSignalId}
Get detailed talent signal by ID.

**URL:** `https://app.tryspecter.com/api/v1/talent/{talentSignalId}`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| talentSignalId | string | Yes | Talent signal ID |

**Response:** Talent object (see schema below)

---

## Investor Interest Signals

### GET /investor-interest/{signalId}
Get detailed investor interest signal by ID.

**URL:** `https://app.tryspecter.com/api/v1/investor-interest/{signalId}`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| signalId | string | Yes | Investor interest signal ID |

**Response:** InvestorInterest object (see schema below)

---

## Talent Signal Object Schema

```typescript
interface TalentSignal {
  // Signal Identification
  talent_signal_id: string;
  person_id: string;
  signal_date: string;

  // Signal Metrics
  signal_score: number;           // 1-10 scale
  signal_type: string;
  signal_status: string;
  out_of_stealth_advantage: boolean;
  announcement_delay_months: number;
  talent_last_signal: string;

  // New Position
  new_position_title: string;
  new_position_company_id: string;
  new_position_company_name: string;
  new_position_company_website: string;
  new_position_company_tagline: string;

  // Past Position
  past_position_title: string;
  past_position_company_id: string;
  past_position_company_name: string;
  past_position_company_website: string;

  // Tenure
  current_tenure: number;
  average_tenure: number;

  // Person Profile
  first_name: string;
  last_name: string;
  full_name: string;
  profile_picture_url: string;
  linkedin_url: string;
  twitter_url: string;
  github_url: string;
  about: string;
  tagline: string;
  location: string;
  region: string;

  // Professional
  level_of_seniority: string;
  years_of_experience: number;
  education_level: string;

  // Background
  experience: Array<{
    company_name: string;
    company_id?: string;
    title: string;
    start_date: string;
    end_date?: string;
    description?: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field_of_study: string;
    start_date: string;
    end_date: string;
  }>;
  skills: string[];
  languages: Array<{
    language: string;
    proficiency: string;
  }>;

  // Engagement
  highlights: string[];
  linkedin_followers: number;
  linkedin_connections: number;
}
```

---

## Investor Interest Signal Object Schema

```typescript
interface InvestorInterestSignal {
  // Signal Identification
  signal_id: string;
  signal_date: string;

  // Signal Metrics
  signal_score: number;           // 1-10 scale
  signal_type: 'Company' | 'Talent';
  source_types: Array<
    'influencer' | 'journalist' | 'investor' | 'insider' |
    'angel' | 'investment_bank' | 'venture_capital' | 'private_equity'
  >;

  // Funding Context
  signal_total_funding_usd: number;
  signal_last_funding_usd: number;
  signal_last_funding_date: string;
  signal_investors: Array<{
    name: string;
  }>;

  // Entity Reference
  entity_id: string;  // Company or person ID

  // Company Details (if signal_type is Company)
  company?: {
    id: string;
    name: string;
    description: string;
    website: string;
    linkedin_url: string;
    twitter_url: string;
    founded_year: number;
    location: string;
    industries: string[];
  };

  // Person Details (if signal_type is Talent)
  person?: {
    person_id: string;
    first_name: string;
    last_name: string;
    full_name: string;
    linkedin_url: string;
    twitter_url: string;
    current_position_title: string;
    current_position_company_name: string;
  };
}
```

---

## Signal Score Interpretation

Both talent signals and investor interest signals use a **1-10 confidence scale**:

| Score Range | Interpretation |
|-------------|----------------|
| 9-10 | Very high confidence |
| 7-8 | High confidence (reliable match) |
| 5-6 | Moderate confidence |
| 3-4 | Low confidence |
| 1-2 | Very low confidence |

---

## Source Types for Investor Interest

| Source Type | Description |
|-------------|-------------|
| `influencer` | Social media influencer mention |
| `journalist` | Press/media coverage |
| `investor` | General investor activity |
| `insider` | Internal company signal |
| `angel` | Angel investor interest |
| `investment_bank` | Investment bank coverage |
| `venture_capital` | VC firm interest |
| `private_equity` | PE firm interest |
