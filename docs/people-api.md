# People API Reference

## Enrichment

### POST /people
Enrich person data by providing a LinkedIn identifier.

**URL:** `https://app.tryspecter.com/api/v1/people`

**Credits:** 1 per person returned

**Request Body** (exactly one identifier):
```json
{
  "linkedin_url": "https://linkedin.com/in/john-smith",  // or
  "linkedin_id": "john-smith",                           // or
  "linkedin_num_id": 123456789,                          // or
  "linkedin_urn": 987654321
}
```

**Response Codes:**
| Status | Description |
|--------|-------------|
| 200 | Person found with complete profile data |
| 202 | Person queued for enrichment (within 24 hours) |
| 400 | Validation error |
| 401/403 | Auth errors |

**202 Response:**
```json
{
  "uuid": "abc-123",
  "status": "queued"
}
```

**Note:** Queries for `linkedin_num_id` and `linkedin_urn` will not be enriched if they don't exist.

---

## Person Lookup

### GET /people/{personId}
Get detailed person information by Specter ID.

**URL:** `https://app.tryspecter.com/api/v1/people/{personId}`

**Credits:** 1 per request

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| personId | string | Yes | Specter person ID (format: `per_xxx`) |

**Response:** Person object (see schema below)

---

## Person Email

### GET /people/{personId}/email
Get a person's professional or personal email.

**URL:** `https://app.tryspecter.com/api/v1/people/{personId}/email`

**Credits:** 1 per email returned

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| personId | string | Yes | Specter person ID |

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | No | `professional` or `personal` (default: tries professional first) |

**Response:**
```json
{
  "email": "j.smith@example.com",
  "type": "professional"
}
```

**Response Codes:**
| Status | Description |
|--------|-------------|
| 200 | Email found |
| 204 | Person exists but no email available |
| 404 | Person not found |

---

## Person by Email

### POST /people/by-email
Find a person by their email address.

**URL:** `https://app.tryspecter.com/api/v1/people/by-email`

**Credits:** 1 per request

**Request Body:**
```json
{
  "email": "john.smith@example.com"
}
```

**Response:**
```json
{
  "person_id": "per_abc123",
  "first_name": "John",
  "last_name": "Smith",
  "linkedin_url": "https://linkedin.com/in/john-smith",
  "company_id": "comp_xyz789",
  "score": 8
}
```

**Score:** Confidence metric (1-10). Score of 7+ indicates reliable match.

**Response Codes:**
| Status | Description |
|--------|-------------|
| 200 | Match found |
| 204 | No match found |

---

## Person Object Schema

```typescript
interface Person {
  // Identifiers
  person_id: string;              // format: per_xxx
  talent_signal_ids: string[];
  investor_signal_ids: string[];

  // Profile
  first_name: string;
  last_name: string;
  full_name: string;
  profile_picture_url: string;
  about: string;
  tagline: string;

  // Social URLs
  linkedin_url: string;
  linkedin_num_id: number;
  linkedin_urn: number;
  twitter_url: string;
  github_url: string;

  // Location
  location: string;
  region: string;

  // Professional
  level_of_seniority: string;
  years_of_experience: number;
  current_position_title: string;
  current_position_company_name: string;
  current_position_company_website: string;
  past_position_title: string;
  past_position_company_name: string;
  past_position_company_website: string;
  current_tenure: number;
  average_tenure: number;

  // Experience
  experience: Array<{
    company_name: string;
    company_id?: string;
    company_website?: string;
    title: string;
    start_date: string;
    end_date?: string;
    description?: string;
    is_current: boolean;
  }>;

  // Education
  education: Array<{
    institution: string;
    degree: string;
    field_of_study: string;
    start_date: string;
    end_date: string;
  }>;
  education_level: string;

  // Skills & Languages
  skills: string[];
  languages: Array<{
    language: string;
    proficiency: string;
  }>;

  // Engagement
  linkedin_followers: number;
  linkedin_connections: number;

  // Metadata
  highlights: string[];
  last_updated: string;
}
```

---

## Entities Text Search

### POST /entities/text-search
Extract company and investor entities from unstructured text.

**URL:** `https://app.tryspecter.com/api/v1/entities/text-search`

**Credits:** 1 per request

**Request Body:**
```json
{
  "text": "Earlier this year, Sequoia Capital expanded its presence in Europe, backing several fintech startups..."
}
```

**Limit:** 1,000 characters max

**Response:**
```json
[
  {
    "source_name": "sequoia capital",
    "entity_id": "inv_84f563826c689ceb42aff52a",
    "entity_type": "investor",
    "context": "primary"
  }
]
```

**Entity Types:** `company` or `investor` (people not supported)

**Context Values:**
- `primary` - Main subject of the text
- `active` - Meaningful role in the content
- `passive` - Incidental mention

**Notes:**
- Returns empty array when no matches found
- People entities not currently supported
