# Specter CLI Implementation Plan

A production-grade CLI for the Specter API with full TypeScript types, comprehensive testing, and agent-friendly error handling.

---

## Project Structure

Based on the Attio CLI patterns:

```
specter-cli/
├── src/
│   ├── cli.ts                    # Main CLI entry point
│   ├── api/
│   │   ├── client.ts             # HTTP client with retry/rate-limit handling
│   │   ├── errors.ts             # Error classes and parsing
│   │   ├── types.ts              # Zod schemas and TypeScript types
│   │   └── endpoints/
│   │       ├── companies.ts      # Company endpoints
│   │       ├── people.ts         # People endpoints
│   │       ├── lists.ts          # Lists management
│   │       ├── searches.ts       # Saved searches
│   │       ├── talent.ts         # Talent signals
│   │       ├── investor-interest.ts  # Investor interest signals
│   │       └── entities.ts       # Entity text search
│   ├── commands/
│   │   ├── companies.ts          # specter companies [subcommand]
│   │   ├── people.ts             # specter people [subcommand]
│   │   ├── lists.ts              # specter lists [subcommand]
│   │   ├── searches.ts           # specter searches [subcommand]
│   │   ├── talent.ts             # specter talent [subcommand]
│   │   ├── investor-interest.ts  # specter investor-interest [subcommand]
│   │   └── entities.ts           # specter entities [subcommand]
│   ├── formatters/
│   │   ├── json.ts               # JSON output
│   │   ├── table.ts              # Table output (cli-table3)
│   │   └── csv.ts                # CSV export
│   └── utils/
│       ├── config.ts             # Environment/config loading
│       ├── validation.ts         # Input validation helpers
│       └── pagination.ts         # Pagination utilities
├── tests/
│   ├── unit/
│   │   ├── api/
│   │   │   ├── client.test.ts
│   │   │   ├── errors.test.ts
│   │   │   └── endpoints/
│   │   ├── commands/
│   │   ├── formatters/
│   │   └── utils/
│   └── integration/
│       ├── companies.test.ts
│       ├── people.test.ts
│       ├── lists.test.ts
│       ├── searches.test.ts
│       └── signals.test.ts
├── docs/                         # API reference documentation
├── .env.example
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── vitest.integration.config.ts
└── README.md
```

---

## Technology Stack

| Component | Technology |
|-----------|------------|
| Runtime | Node.js >= 18.0.0 |
| Language | TypeScript (strict mode, no `any`/`unknown`) |
| CLI Framework | Commander.js |
| HTTP Client | Axios |
| Validation | Zod |
| Testing | Vitest |
| Table Output | cli-table3 |
| CSV Export | csv-stringify |
| Environment | dotenv |

---

## Implementation Phases

### Phase 1: Project Foundation

**Goal:** Set up project structure, configuration, and base infrastructure.

#### Step 1.1: Project Initialization
- Initialize npm project
- Configure TypeScript (strict mode)
- Set up Vitest for unit and integration tests
- Create folder structure

**Files:**
- `package.json`
- `tsconfig.json`
- `vitest.config.ts`
- `vitest.integration.config.ts`
- `.env.example`

**Tests:**
- Verify TypeScript compilation
- Verify test runner works

---

#### Step 1.2: Configuration Module
Implement environment/config loading.

**File:** `src/utils/config.ts`

```typescript
interface Config {
  apiKey: string;
  baseUrl: string;
}

function getConfig(apiKeyOverride?: string): Config
```

**Unit Tests:**
- Returns config when `SPECTER_API_KEY` is set
- Throws error when API key is missing and no override
- Override takes precedence over env var
- Base URL is correct

---

#### Step 1.3: Error Classes
Implement error hierarchy for API errors.

**File:** `src/api/errors.ts`

```typescript
class SpecterApiError extends Error {
  statusCode: number;
  errorCode: string;
}

class RateLimitError extends SpecterApiError { retryAfter: number }
class CreditLimitError extends SpecterApiError { resetTime: number }
class NotFoundError extends SpecterApiError {}
class AuthenticationError extends SpecterApiError {}
class ValidationError extends SpecterApiError {}

function parseApiError(statusCode: number, data: unknown): SpecterApiError
```

**Unit Tests:**
- Each error class creates proper instances
- `parseApiError` maps status codes correctly:
  - 401 → AuthenticationError
  - 403 → AuthenticationError
  - 404 → NotFoundError
  - 422 → ValidationError
  - 429 → RateLimitError or CreditLimitError
- Error messages are human-readable

---

#### Step 1.4: HTTP Client
Implement base HTTP client with retry logic.

**File:** `src/api/client.ts`

```typescript
class SpecterClient {
  constructor(apiKeyOverride?: string)

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T>
  async post<T>(path: string, data?: unknown): Promise<T>
  async patch<T>(path: string, data?: unknown): Promise<T>
  async delete<T>(path: string): Promise<T>
}
```

**Features:**
- Base URL: `https://app.tryspecter.com/api/v1`
- Header: `X-API-KEY`
- 30-second timeout
- Automatic retry (3x) for rate limits (429)
- Parse `X-RateLimit-*` and `X-CreditLimit-*` headers

**Unit Tests (with mocked axios):**
- Makes requests with correct headers
- Retries on 429 with backoff
- Throws appropriate errors for each status code
- Respects `X-RateLimit-Reset` header

---

### Phase 2: Type System

**Goal:** Define all Zod schemas and TypeScript types.

#### Step 2.1: Core Types

**File:** `src/api/types.ts`

**Schemas to define:**
- `CompanySchema` - Full company object (60+ fields)
- `CompanySearchResultSchema` - Basic company from search
- `PersonSchema` - Full person object
- `PersonSearchResultSchema` - Person from by-email
- `TalentSignalSchema` - Talent signal object
- `InvestorInterestSignalSchema` - Investor interest object
- `CompanyListSchema` / `PeopleListSchema` - List metadata
- `SavedSearchSchema` - Search metadata
- `ErrorResponseSchema` - API error response
- `PaginationParams` - page/limit parameters

**Unit Tests:**
- Valid data passes validation
- Invalid data throws with clear messages
- Optional fields handled correctly
- Nested objects validated

---

### Phase 3: API Endpoints

**Goal:** Implement all endpoint classes with proper typing.

#### Step 3.1: Companies Endpoints

**File:** `src/api/endpoints/companies.ts`

```typescript
class CompanyEndpoints {
  constructor(private client: SpecterClient)

  // Enrichment
  async enrich(params: EnrichCompanyParams): Promise<Company[]>

  // Lookup
  async getById(companyId: string): Promise<Company>

  // Discovery
  async getSimilar(companyId: string, options?: SimilarOptions): Promise<string[]>
  async getPeople(companyId: string, options?: PeopleOptions): Promise<CompanyPerson[]>
  async search(query: string): Promise<CompanySearchResult[]>
}
```

**Unit Tests:**
- Each method calls correct endpoint
- Parameters are passed correctly
- Response is validated with Zod
- Errors are thrown appropriately

**Integration Tests:**
- `enrich()` with valid domain returns company data
- `getById()` with valid ID returns company
- `getSimilar()` returns array of IDs
- `getPeople()` returns team members
- `search()` returns matching companies
- Invalid ID returns 404 error

---

#### Step 3.2: People Endpoints

**File:** `src/api/endpoints/people.ts`

```typescript
class PeopleEndpoints {
  constructor(private client: SpecterClient)

  async enrich(params: EnrichPersonParams): Promise<Person | EnrichmentQueued>
  async getById(personId: string): Promise<Person>
  async getEmail(personId: string, type?: 'professional' | 'personal'): Promise<EmailResult | null>
  async findByEmail(email: string): Promise<PersonMatch | null>
}
```

**Unit Tests:**
- Methods call correct endpoints
- 202 response handled for queued enrichment
- 204 response returns null for email/findByEmail

**Integration Tests:**
- `enrich()` with valid LinkedIn URL
- `getById()` with valid person ID
- `getEmail()` returns email or null
- `findByEmail()` returns match or null

---

#### Step 3.3: Lists Endpoints

**File:** `src/api/endpoints/lists.ts`

```typescript
class ListEndpoints {
  constructor(private client: SpecterClient)

  // Company Lists
  async getCompanyLists(): Promise<CompanyList[]>
  async createCompanyList(params: CreateListParams): Promise<string>
  async getCompanyList(listId: string): Promise<CompanyListDetail>
  async getCompanyListResults(listId: string, options?: PaginationOptions): Promise<Company[]>
  async modifyCompanyList(listId: string, params: ModifyListParams): Promise<void>
  async deleteCompanyList(listId: string): Promise<void>

  // People Lists (same pattern)
  async getPeopleLists(): Promise<PeopleList[]>
  async createPeopleList(params: CreateListParams): Promise<string>
  async getPeopleList(listId: string): Promise<PeopleListDetail>
  async getPeopleListResults(listId: string, options?: PaginationOptions): Promise<Person[]>
  async modifyPeopleList(listId: string, params: ModifyListParams): Promise<void>
  async deletePeopleList(listId: string): Promise<void>
}
```

**Unit Tests:**
- All methods call correct endpoints
- UUID validation for listId
- Pagination parameters passed correctly

**Integration Tests:**
- Full CRUD cycle for company list
- Full CRUD cycle for people list
- Pagination works correctly

---

#### Step 3.4: Searches Endpoints

**File:** `src/api/endpoints/searches.ts`

```typescript
class SearchEndpoints {
  constructor(private client: SpecterClient)

  async getAll(): Promise<SavedSearch[]>
  async delete(searchId: number): Promise<void>

  // Company searches
  async getCompanySearchDetails(searchId: number): Promise<CompanySearchDetails>
  async getCompanySearchResults(searchId: number, options?: SearchResultOptions): Promise<Company[]>

  // People searches
  async getPeopleSearchDetails(searchId: number): Promise<PeopleSearchDetails>
  async getPeopleSearchResults(searchId: number, options?: PaginationOptions): Promise<Person[]>

  // Talent searches
  async getTalentSearchDetails(searchId: number): Promise<TalentSearchDetails>
  async getTalentSearchResults(searchId: number, options?: PaginationOptions): Promise<TalentSignal[]>

  // Investor interest searches
  async getInvestorInterestSearchDetails(searchId: number): Promise<InvestorInterestSearchDetails>
  async getInvestorInterestSearchResults(searchId: number, options?: PaginationOptions): Promise<InvestorInterestSignal[]>
}
```

**Integration Tests:**
- List all searches
- Get search details
- Get search results with pagination
- Filter options work (new, newGrowthHighlights, etc.)

---

#### Step 3.5: Signals Endpoints

**File:** `src/api/endpoints/talent.ts`

```typescript
class TalentEndpoints {
  constructor(private client: SpecterClient)

  async getById(signalId: string): Promise<TalentSignal>
}
```

**File:** `src/api/endpoints/investor-interest.ts`

```typescript
class InvestorInterestEndpoints {
  constructor(private client: SpecterClient)

  async getById(signalId: string): Promise<InvestorInterestSignal>
}
```

---

#### Step 3.6: Entities Endpoint

**File:** `src/api/endpoints/entities.ts`

```typescript
class EntityEndpoints {
  constructor(private client: SpecterClient)

  async textSearch(text: string): Promise<EntityMatch[]>
}
```

---

### Phase 4: Formatters

**Goal:** Implement output formatters.

#### Step 4.1: JSON Formatter

**File:** `src/formatters/json.ts`

```typescript
function formatJson(data: unknown): string
```

#### Step 4.2: Table Formatter

**File:** `src/formatters/table.ts`

```typescript
function formatCompaniesTable(companies: Company[]): string
function formatPeopleTable(people: Person[]): string
function formatListsTable(lists: CompanyList[] | PeopleList[]): string
function formatSearchesTable(searches: SavedSearch[]): string
function formatGenericTable(data: Record<string, unknown>[]): string
```

#### Step 4.3: CSV Formatter

**File:** `src/formatters/csv.ts`

```typescript
function formatCsv(data: Record<string, unknown>[]): string
```

**Unit Tests:**
- JSON output is valid JSON
- Tables render correctly
- CSV handles nested objects
- Empty arrays handled gracefully

---

### Phase 5: CLI Commands

**Goal:** Implement all CLI commands with help messages.

#### Step 5.1: Main CLI Entry Point

**File:** `src/cli.ts`

```typescript
#!/usr/bin/env node
import { Command } from 'commander';

const program = new Command();
program
  .name('specter')
  .description('CLI for the Specter API - company and people intelligence')
  .version('1.0.0');

// Global options
program.option('--api-key <key>', 'Override SPECTER_API_KEY environment variable');
program.option('--format <format>', 'Output format: json, table, csv', 'json');
program.option('--verbose', 'Show detailed error information');

// Register commands
program.addCommand(createCompaniesCommand());
program.addCommand(createPeopleCommand());
program.addCommand(createListsCommand());
program.addCommand(createSearchesCommand());
program.addCommand(createTalentCommand());
program.addCommand(createInvestorInterestCommand());
program.addCommand(createEntitiesCommand());

program.parse();
```

---

#### Step 5.2: Companies Command

**File:** `src/commands/companies.ts`

```bash
# Enrichment
specter companies enrich --domain tryspecter.com
specter companies enrich --linkedin-url https://linkedin.com/company/specter
specter companies enrich --website https://tryspecter.com

# Lookup
specter companies get <companyId>

# Discovery
specter companies similar <companyId> [--growth-stage seed,early] [--limit 50]
specter companies people <companyId> [--founders] [--ceo] [--department Engineering] [--page 0] [--limit 50]
specter companies search <query>
```

---

#### Step 5.3: People Command

**File:** `src/commands/people.ts`

```bash
# Enrichment
specter people enrich --linkedin-url https://linkedin.com/in/john-smith
specter people enrich --linkedin-id john-smith

# Lookup
specter people get <personId>
specter people email <personId> [--type professional|personal]
specter people find-by-email <email>
```

---

#### Step 5.4: Lists Command

**File:** `src/commands/lists.ts`

```bash
# Company lists
specter lists companies list
specter lists companies create <name> [--company-ids id1,id2] [--public]
specter lists companies get <listId>
specter lists companies results <listId> [--page 0] [--limit 50] [--new-growth] [--new-funding]
specter lists companies add <listId> --ids id1,id2
specter lists companies remove <listId> --ids id1,id2
specter lists companies delete <listId>

# People lists
specter lists people list
specter lists people create <name> [--people-ids id1,id2] [--public]
specter lists people get <listId>
specter lists people results <listId> [--page 0] [--limit 50]
specter lists people add <listId> --ids id1,id2
specter lists people remove <listId> --ids id1,id2
specter lists people delete <listId>
```

---

#### Step 5.5: Searches Command

**File:** `src/commands/searches.ts`

```bash
# List all searches
specter searches list [--type company|people|talent|investor-interest]

# Company searches
specter searches companies get <searchId>
specter searches companies results <searchId> [--page 0] [--limit 50] [--new] [--new-growth] [--new-funding]

# People searches
specter searches people get <searchId>
specter searches people results <searchId> [--page 0] [--limit 50]

# Talent searches
specter searches talent get <searchId>
specter searches talent results <searchId> [--page 0] [--limit 50]

# Investor interest searches
specter searches investor-interest get <searchId>
specter searches investor-interest results <searchId> [--page 0] [--limit 50]

# Delete
specter searches delete <searchId>
```

---

#### Step 5.6: Talent Command

**File:** `src/commands/talent.ts`

```bash
specter talent get <signalId>
```

---

#### Step 5.7: Investor Interest Command

**File:** `src/commands/investor-interest.ts`

```bash
specter investor-interest get <signalId>
```

---

#### Step 5.8: Entities Command

**File:** `src/commands/entities.ts`

```bash
specter entities search --text "Sequoia Capital invested in..."
specter entities search --file ./article.txt
```

---

### Phase 6: Polish & Documentation

#### Step 6.1: Error Messages
- User-friendly error messages for all scenarios
- Suggestions for common mistakes
- Recovery hints for rate limits and credit exhaustion

#### Step 6.2: Help Messages
- Comprehensive `--help` for every command
- Examples in help text
- Link to documentation

#### Step 6.3: README
- Installation instructions
- Quick start guide
- All commands documented
- Environment variables
- Examples

---

## TDD Workflow

For each step:

### 1. Write Tests First

```bash
# Create test file
touch tests/unit/api/endpoints/companies.test.ts
```

Write tests covering:
- Happy path
- Edge cases
- Error scenarios
- Input validation

### 2. Run Tests (Expect Failure)

```bash
npm run test -- --grep "CompanyEndpoints"
```

### 3. Implement Minimum Code

Write just enough code to make tests pass.

### 4. Run Tests (Expect Pass)

```bash
npm run test
```

### 5. Refactor

Improve code while keeping tests green.

### 6. Integration Tests

```bash
npm run test:integration
```

Test against live API with real credentials.

### 7. Document

Update README and help messages.

---

## Implementation Order

| Order | Phase | Step | Description | Estimated Tests |
|-------|-------|------|-------------|-----------------|
| 1 | 1 | 1.1 | Project setup | 2 |
| 2 | 1 | 1.2 | Config module | 4 |
| 3 | 1 | 1.3 | Error classes | 10 |
| 4 | 1 | 1.4 | HTTP client | 12 |
| 5 | 2 | 2.1 | Type schemas | 20 |
| 6 | 3 | 3.1 | Companies endpoints | 15 |
| 7 | 3 | 3.2 | People endpoints | 12 |
| 8 | 3 | 3.3 | Lists endpoints | 18 |
| 9 | 3 | 3.4 | Searches endpoints | 16 |
| 10 | 3 | 3.5 | Signals endpoints | 6 |
| 11 | 3 | 3.6 | Entities endpoint | 4 |
| 12 | 4 | 4.1-4.3 | Formatters | 12 |
| 13 | 5 | 5.1 | CLI entry point | 4 |
| 14 | 5 | 5.2 | Companies command | 10 |
| 15 | 5 | 5.3 | People command | 8 |
| 16 | 5 | 5.4 | Lists command | 14 |
| 17 | 5 | 5.5 | Searches command | 12 |
| 18 | 5 | 5.6-5.8 | Signals/Entities commands | 6 |
| 19 | 6 | 6.1-6.3 | Polish & docs | - |

**Total Estimated Tests:** ~165

---

## Environment Variables

```bash
# Required
SPECTER_API_KEY=your-api-key

# Optional
DEBUG_API_ERRORS=true   # Show full error details
```

---

## NPM Scripts

```json
{
  "scripts": {
    "build": "tsc",
    "dev": "tsx src/cli.ts",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:integration": "vitest run --config vitest.integration.config.ts",
    "type-check": "tsc --noEmit",
    "lint": "eslint src tests",
    "format": "prettier --write ."
  }
}
```

---

## Ready to Start?

Begin with **Phase 1, Step 1.1** - Project Initialization.

Create the basic project structure and verify TypeScript and Vitest work correctly before proceeding.
