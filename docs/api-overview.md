# Specter API Overview

## Base URL

```
https://app.tryspecter.com/api/v1
```

## API Tiers

### Enrichment API
- Targeted enrichment of companies or individuals
- Endpoints: `/companies` (POST), `/people` (POST)
- No web app access required

### Full API
- Complete data access including proprietary feeds (Talent Signals, Interest Signals)
- Workflow automation through saved searches
- Requires at least one web app seat

---

## Authentication

### API Key
- Single team-level API key (shared across all team members)
- Obtain from: [API Console](https://app.tryspecter.com/settings/api-console)
- Request access: Select "Request API Access" for same-day approval

### Header Format
```bash
X-API-KEY: your-api-key-here
```

### Example Request
```bash
curl -X 'GET' \
  -H 'X-API-KEY: 1234-2345-3456-4567' \
  -H 'accept: application/json' \
  'https://app.tryspecter.com/api/v1/lists'
```

### Security
- Treat API key with same confidentiality as a password
- Do not share publicly
- Key grants access to entire team's workspace data

### Data Access Requirements
- Resources must be explicitly enabled for API access
- Toggle "Share with API" on saved searches/lists in the platform
- API-created lists are automatically shareable
- Saved searches cannot be created through the API

---

## Error Handling

### Error Response Format
```json
{
  "errorCode": "API_KEY_MISSING",
  "message": "No API Key was presented on the header X-API-KEY"
}
```

### HTTP Status Codes

| Status | Description | Credits | Rate Limit |
|--------|-------------|---------|------------|
| **400** | Malformed or missing request fields | Not deducted | Applied |
| **401** | Invalid API key | Not deducted | Applied |
| **403** | Valid key lacks endpoint access (subscription plan) | Not deducted | Applied |
| **404** | Requested resource does not exist | Not deducted | Applied |
| **422** | Validation failure | Not deducted | Applied |
| **429** | Rate or credit limit exceeded | Not deducted | Applied |
| **5xx** | Internal server error | Preserved | May apply |

### Common Error Codes

| errorCode | Description |
|-----------|-------------|
| `API_KEY_MISSING` | No API key in X-API-KEY header |
| `API_KEY_NOT_VALID` | Invalid API key |
| `NOT_PERMITTED` | Insufficient permissions |
| `INVALID_LIST_UUID` | Invalid UUID format for list ID |
| `NO_TEAM_ADMIN` | Cannot process without team admin |
| `RATE_LIMITED` | Rate limit exceeded |
| `OUT_OF_CREDITS` | Credit limit exceeded |

---

## Rate Limits

### Limit
- **15 requests per second** per API key
- Exceeding triggers HTTP 429 response

### Response Headers
| Header | Description |
|--------|-------------|
| `X-RateLimit-Limit` | Maximum requests per second |
| `X-RateLimit-Remaining` | Available requests in current window |
| `X-RateLimit-Reset` | Decimal seconds until restriction clears |

### Handling Strategy
- Monitor response headers
- Implement throttling to stay under 15 req/sec
- One-second rolling window resets automatically

---

## Credit Limits

### Allocation
- Credits are **per team** (not per member)
- Shared across all endpoints that return results
- Reset monthly on team renewal date (no rollover)

### Consumption
- Each successful result consumes **1 credit**
- Example: Query for 48 results = 48 credits used

### Response Headers
| Header | Description |
|--------|-------------|
| `X-CreditLimit-Limit` | Total credits available |
| `X-CreditLimit-Remaining` | Credits remaining |
| `X-CreditLimit-Reset` | Seconds until renewal |

### When Depleted
- Returns HTTP 429 with `errorCode: OUT_OF_CREDITS`
- Wait for monthly reset or contact support@tryspecter.com

---

## Pagination

### Query Parameters
| Parameter | Description | Default | Max |
|-----------|-------------|---------|-----|
| `page` | Zero-based page index | 0 | - |
| `limit` | Items per page | 50 | 5,000 |

### Example
```
GET /searches/companies/{searchId}/results?page=1&limit=500
```
This retrieves items 500-999 from the result set.

### Important Notes
- Each page request counts toward rate limits and credits
- Continue requesting until no additional results
- Zero-based indexing (first page is `page=0`)

---

## Lists & Searches

### Availability Requirements
Resources are API-accessible when:
1. Created by the API (lists only)
2. Shared with the API via UI toggle
3. Shared globally by Specter

### Enabling API Access
1. Navigate to My Specter → Searches/Lists
2. Select your resource
3. Open options menu
4. Toggle "Share with API"

### Saved Searches
- **Cannot** be created via API
- Can query searches that are shared with API or globally shared

### Lists
- **Can** be created via API
- API-created lists automatically have API sharing enabled
- Ownership defaults to first team admin

---

## API Changelog (v0.1.0)

### November 2025
- Person lookup supports `linkedin_num_id` and `linkedin_urn`
- New response fields: `linkedin_urn`, `linkedin_num_id`, `last_updated`
- Person lookup by email address
- Entities text search for structured data extraction

### October 2025
- Investor interest signals endpoints

### September 2025
- Company search endpoint

### August 2025
- `founders_info` with `specter_person_id`
- `specter_strategic_signal_ids` field

### June 2025
- CEO filter for company people endpoint
- "Share to API" toggle
- Email retrieval endpoint

### February-May 2025
- Initial API launch
- Enrichment endpoints
- Similar companies endpoint
- People and talent signals management
