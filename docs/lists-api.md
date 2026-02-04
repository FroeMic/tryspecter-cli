# Lists API Reference

Lists allow you to organize companies and people into custom collections.

---

## Company Lists

### GET /lists/companies
Get all company lists accessible to your API key.

**URL:** `https://app.tryspecter.com/api/v1/lists/companies`

**Response:**
```json
[
  {
    "id": "a1d2434c-e089-480a-8a27-9909d2f558b4",
    "name": "Target Companies",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-20T14:45:00Z",
    "is_global": false,
    "company_count": 150,
    "shared_with": ["user_id_1", "user_id_2"]
  }
]
```

---

### POST /lists/companies
Create a new company list.

**URL:** `https://app.tryspecter.com/api/v1/lists/companies`

**Request Body:**
```json
{
  "name": "My Target Companies",
  "company_ids": ["comp_abc123", "comp_def456"],
  "is_public": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Unique list name |
| company_ids | string[] | No | Initial company IDs to add |
| is_public | boolean | No | Team visibility |

**Response:** UUID string of created list

**Notes:**
- List names must be unique
- First team admin becomes owner
- API-created lists automatically have API sharing enabled

---

### GET /lists/companies/{listId}
Get specific company list metadata.

**URL:** `https://app.tryspecter.com/api/v1/lists/companies/{listId}`

**Response:**
```json
{
  "id": "a1d2434c-e089-480a-8a27-9909d2f558b4",
  "name": "Favourites",
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-20T14:45:00Z",
  "companies": [
    {
      "company_id": "comp_abc123",
      "created_at": "2025-01-16T09:00:00Z"
    }
  ]
}
```

---

### GET /lists/companies/{listId}/results
Get companies in a list with full details.

**URL:** `https://app.tryspecter.com/api/v1/lists/companies/{listId}/results`

**Credits:** 1 per company returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| newGrowthHighlights | boolean | No | Only companies with recent growth changes |
| newFundingHighlights | boolean | No | Only companies with recent funding changes |
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of Company objects

---

### PATCH /lists/companies/{listId}
Modify a company list (add/remove companies).

**URL:** `https://app.tryspecter.com/api/v1/lists/companies/{listId}`

**Request Body:**
```json
{
  "add_ids": ["comp_abc123", "comp_def456"],
  "delete_ids": ["comp_ghi789"]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| add_ids | string[] | No | Company IDs to add |
| delete_ids | string[] | No | Company IDs to remove |

**Notes:**
- Operations run in order: add first, then remove
- If ID appears in both arrays, it will NOT be in the list after update
- List must be shared with API to be modifiable

---

### DELETE /lists/companies/{listId}
Permanently delete a company list.

**URL:** `https://app.tryspecter.com/api/v1/lists/companies/{listId}`

**Warning:** This action cannot be undone.

---

## People Lists

### GET /lists/people
Get all people lists accessible to your API key.

**URL:** `https://app.tryspecter.com/api/v1/lists/people`

**Response:**
```json
[
  {
    "id": "b2e3545d-f190-591b-9b38-0010e3g669c5",
    "name": "Key Contacts",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-20T14:45:00Z",
    "is_global": false,
    "people_count": 75,
    "shared_with": ["user_id_1"]
  }
]
```

---

### POST /lists/people
Create a new people list.

**URL:** `https://app.tryspecter.com/api/v1/lists/people`

**Request Body:**
```json
{
  "name": "Target Executives",
  "people_ids": ["per_abc123", "per_def456"],
  "is_public": true
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Unique list name |
| people_ids | string[] | No | Initial person IDs (format: `per_xxx`) |
| is_public | boolean | No | Team visibility |

**Response:** UUID string of created list

---

### GET /lists/people/{listId}
Get specific people list metadata.

**URL:** `https://app.tryspecter.com/api/v1/lists/people/{listId}`

**Response:**
```json
{
  "id": "b2e3545d-f190-591b-9b38-0010e3g669c5",
  "name": "Favourites",
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-20T14:45:00Z",
  "people": [
    {
      "person_id": "per_abc123",
      "created_at": "2025-01-16T09:00:00Z"
    }
  ]
}
```

---

### GET /lists/people/{listId}/results
Get people in a list with full details.

**URL:** `https://app.tryspecter.com/api/v1/lists/people/{listId}/results`

**Credits:** 1 per person returned

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | No | Results per page (default: 50) |
| page | number | No | Page number, 0-indexed (default: 0) |

**Response:** Array of Person objects

---

### PATCH /lists/people/{listId}
Modify a people list (add/remove people).

**URL:** `https://app.tryspecter.com/api/v1/lists/people/{listId}`

**Request Body:**
```json
{
  "add_ids": ["per_abc123", "per_def456"],
  "delete_ids": ["per_ghi789"]
}
```

---

### DELETE /lists/people/{listId}
Permanently delete a people list.

**URL:** `https://app.tryspecter.com/api/v1/lists/people/{listId}`

**Warning:** This action cannot be undone.

---

## List Response Object

```typescript
interface CompanyList {
  id: string;           // UUID
  name: string;
  created_at: string;   // ISO 8601
  updated_at: string;   // ISO 8601
  is_global: boolean;
  company_count: number;
  shared_with: string[];
}

interface PeopleList {
  id: string;           // UUID
  name: string;
  created_at: string;   // ISO 8601
  updated_at: string;   // ISO 8601
  is_global: boolean;
  people_count: number;
  shared_with: string[];
}

interface ListDetail {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  companies?: Array<{ company_id: string; created_at: string }>;
  people?: Array<{ person_id: string; created_at: string }>;
}
```
