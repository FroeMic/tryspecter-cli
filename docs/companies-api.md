# Companies API Reference

## Enrichment

### POST /companies
Enrich company data by providing an identifier.

**URL:** `https://app.tryspecter.com/api/v1/companies`

**Credits:** 1 per company returned

**Request Body** (exactly one identifier):
```json
{
  "website_url": "https://tryspecter.com",  // or
  "domain": "tryspecter.com",               // or
  "linkedin_url": "https://linkedin.com/company/specter", // or
  "linkedin_id": "12345678",                // or
  "crunchbase_url": "https://crunchbase.com/organization/specter"
}
```

**Notes:**
- Domain identifier matches both primary domain and aliases (may return multiple companies)
- Empty results trigger internal data gathering for that company

**Response:** Array of Company objects

---

## Company Lookup

### GET /companies/{companyId}
Get detailed company information by Specter ID.

**URL:** `https://app.tryspecter.com/api/v1/companies/{companyId}`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| companyId | string | Yes | Specter company ID |

**Response:** Company object (see schema below)

---

## Similar Companies

### GET /companies/{companyId}/similar
Find companies similar to a reference company.

**URL:** `https://app.tryspecter.com/api/v1/companies/{companyId}/similar`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| companyId | string | Yes | Reference company ID |

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| growth_stage | string[] | No | Filter by: `no_funding`, `seed`, `early`, `growing`, `late`, `exit` |
| limit | number | No | Max results (capped at 100) |

**Response:** Array of company IDs (use Companies API for full details)

---

## Company People

### GET /companies/{companyId}/people
Get team members of a company.

**URL:** `https://app.tryspecter.com/api/v1/companies/{companyId}/people`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| companyId | string | Yes | Specter company ID |

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | No | Results per page (default: 50, max: 100) |
| page | number | No | Page number, 0-indexed (default: 0) |
| founders | boolean | No | Return only founders |
| ceo | boolean | No | Return only CEOs |
| department | string | No | Filter by department |

**Department Values:**
- `BD & Marketing`
- `Engineering`
- `Finance`
- `HR`
- `Legal & Compliance`
- `Operations`
- `Product & Research`
- `Senior Leadership`
- `Strategy & Corporate`
- `Development`
- `Other`

**Response:**
```json
[
  {
    "person_id": "per_3423df234f3f32f",
    "full_name": "Sarah Chen",
    "title": "CTO",
    "is_founder": false,
    "departments": ["Engineering", "Senior Leadership"],
    "seniority": "Executive Level"
  }
]
```

---

## Company Search

### GET /companies/search
Search companies by name or domain.

**URL:** `https://app.tryspecter.com/api/v1/companies/search`

**Credits:** 1 per request

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | Yes | Search term (name or domain) |

**Limit:** 10 results max

**Response:**
```json
[
  {
    "id": "comp_abc123",
    "name": "Specter",
    "domain": "tryspecter.com",
    "hq": {
      "city": "San Francisco",
      "state": "California",
      "country": "United States",
      "region": "North America"
    },
    "tagline": "Data intelligence platform",
    "founded_year": 2020
  }
]
```

---

## Company Object Schema

```typescript
interface Company {
  // Core
  id: string;
  organization_name: string;
  organization_rank: number;
  organization_name_aliases: string[];
  primary_role: 'company' | 'investor' | 'school';
  roles: string[];

  // Business Info
  description: string;
  tagline: string;
  customer_profile: string;
  customer_focus: 'b2b' | 'b2c' | 'mixed';
  industries: string[];
  sub_industries: string[];
  tags: string[];
  operating_status: 'active' | 'acquired' | 'closed' | 'ipo';

  // Financial & Growth
  founded_year: number;
  employee_count: number;
  employee_count_range: string;
  revenue_estimate_usd: number;
  funding: {
    total_raised_usd: number;
    last_round_amount_usd: number;
    last_round_date: string;
    last_round_type: string;
    valuation_usd: number;
  };
  growth_stage: 'bootstrapped' | 'seed' | 'early' | 'growing' | 'late' | 'exit_stage';

  // Acquisition/IPO
  acquisition?: {
    acquirer: string;
    date: string;
    amount_usd: number;
  };
  ipo?: {
    date: string;
    exchange: string;
    symbol: string;
    price_usd: number;
  };

  // People & Investors
  founder_info: Array<{
    name: string;
    title: string;
    department: string;
    specter_person_id: string;
  }>;
  investors: string[];
  investor_count: number;
  founder_count: number;

  // IP
  patent_count: number;
  trademark_count: number;

  // Operations
  website: {
    domain: string;
    url: string;
    aliases: string[];
  };
  hq: {
    city: string;
    state: string;
    country: string;
    region: string;
  };
  contact: {
    phone: string;
    email: string;
  };
  regions: string[];
  technologies: string[];

  // Traction & Performance
  web: {
    monthly_visits: number;
    bounce_rate: number;
    traffic_sources: object;
    rankings: object;
  };
  traction_metrics: {
    // 1mo, 3mo, 6mo, 12mo, 24mo changes
    [key: string]: number;
  };
  traction_highlights: string[];
  reported_clients: string[];
  highlights: string[];
  new_highlights: string[];

  // Social & Reviews
  socials: {
    twitter_url: string;
    twitter_followers: number;
    facebook_url: string;
    facebook_followers: number;
    linkedin_url: string;
    linkedin_followers: number;
    instagram_url: string;
    instagram_followers: number;
    itunes_url: string;
    google_play_url: string;
    crunchbase_url: string;
  };
  reviews: {
    g2_rating: number;
    trustpilot_rating: number;
    chrome_extension_rating: number;
  };
  news: Array<{
    title: string;
    date: string;
    publisher: string;
    url: string;
  }>;
  awards: string[];

  // Administrative
  last_updated: string; // YYYY-MM-DD
  certification: string[]; // HIPAA, GDPR, SOC 2, etc.
  specter_strategic_signal_ids: string[];
  it_spend: number;
}
```
