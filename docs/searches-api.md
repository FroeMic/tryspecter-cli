# Saved Searches API Reference

Saved searches are pre-configured filters that can be queried for matching results.

**Important:** Saved searches cannot be created via API. They must be created in the web app and shared with the API.

---

## List All Searches

### GET /searches
Get all saved searches accessible to your API key.

**URL:** `https://app.tryspecter.com/api/v1/searches`

**Response:**
```json
[
  {
    "id": 12345,
    "name": "Series A Fintech Companies",
    "is_global": false,
    "query_id": 67890,
    "product_type": "company",
    "full_count": 1500,
    "new_count": 25
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| id | number | Search ID for querying results |
| name | string | Search name |
| is_global | boolean | Specter-recommended search |
| query_id | number | Query ID for UI navigation |
| product_type | string | `company`, `investors`, `people`, or `talent` |
| full_count | number | Total matching results |
| new_count | number | New matches in the most recent month |

---

## Delete Search

### DELETE /searches/{searchId}
Permanently delete a saved search.

**URL:** `https://app.tryspecter.com/api/v1/searches/{searchId}`

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| searchId | number | Yes | Search ID (numeric) |

**Warning:** This action cannot be undone.

---

## Company Searches

### GET /searches/companies/{searchId}
Get company saved search details (metadata only).

**URL:** `https://app.tryspecter.com/api/v1/searches/companies/{searchId}`

**Response:**
```json
{
  "id": 12345,
  "name": "Series A Fintech",
  "is_global": false,
  "query_id": 67890,
  "product_type": "company",
  "full_count": 1500,
  "new_count": 25,
  "new_funding_highlights_count": 10,
  "new_growth_highlights_count": 15
}
```

| Field | Description |
|-------|-------------|
| new_count | New companies in the most recent month |
| new_funding_highlights_count | Companies with new funding changes |
| new_growth_highlights_count | Companies with new growth changes |

---

### GET /searches/companies/{searchId}/results
Get companies matching a saved search.

**URL:** `https://app.tryspecter.com/api/v1/searches/companies/{searchId}/results`

**Credits:** 1 per company returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| new | boolean | No | Only companies first seen in this search |
| newGrowthHighlights | boolean | No | Only companies with new growth changes |
| newFundingHighlights | boolean | No | Only companies with new funding changes |
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of Company objects

---

## People Searches

### GET /searches/people/{searchId}
Get people saved search details (metadata only).

**URL:** `https://app.tryspecter.com/api/v1/searches/people/{searchId}`

**Response:**
```json
{
  "id": 12345,
  "name": "VP Engineering at Series B+",
  "is_global": false,
  "query_id": 67890,
  "product_type": "people",
  "full_count": 500
}
```

---

### GET /searches/people/{searchId}/results
Get people matching a saved search.

**URL:** `https://app.tryspecter.com/api/v1/searches/people/{searchId}/results`

**Credits:** 1 per person returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of Person objects

---

## Talent Searches

### GET /searches/talent/{searchId}
Get talent signals saved search details (metadata only).

**URL:** `https://app.tryspecter.com/api/v1/searches/talent/{searchId}`

**Response:**
```json
{
  "id": 12345,
  "name": "Recent Founder Departures",
  "is_global": true,
  "query_id": 67890,
  "product_type": "talent",
  "full_count": 250
}
```

---

### GET /searches/talent/{searchId}/results
Get talent signals matching a saved search.

**URL:** `https://app.tryspecter.com/api/v1/searches/talent/{searchId}/results`

**Credits:** 1 per talent signal returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of Talent objects

---

## Investor Interest Searches

### GET /searches/investor-interest/{searchId}
Get investor interest signals saved search details.

**URL:** `https://app.tryspecter.com/api/v1/searches/investor-interest/{searchId}`

---

### GET /searches/investor-interest/{searchId}/results
Get investor interest signals matching a saved search.

**URL:** `https://app.tryspecter.com/api/v1/searches/investor-interest/{searchId}/results`

**Credits:** 1 per signal returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of InvestorInterest objects

---

## Search Object Schema

```typescript
interface SavedSearch {
  id: number;
  name: string;
  is_global: boolean;
  query_id: number;
  product_type: 'company' | 'investors' | 'people' | 'talent';
  full_count: number;
  new_count?: number;  // Only for company searches
  new_funding_highlights_count?: number;  // Only for company searches
  new_growth_highlights_count?: number;   // Only for company searches
}
```
