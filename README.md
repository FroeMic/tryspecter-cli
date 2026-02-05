# Specter CLI

A fast, script-friendly command-line interface for the [Specter API](https://tryspecter.com) — company and people intelligence at your fingertips.

## Features

- **Company Intelligence** — Enrich companies by domain, LinkedIn, or website; discover similar companies; explore team members
- **People Data** — Enrich professionals via LinkedIn; retrieve contact emails; reverse-lookup by email
- **Saved Searches** — Query your Specter saved searches for companies, people, talent signals, and investor interest
- **List Management** — Create, modify, and query company and people lists
- **Entity Extraction** — Extract company and investor mentions from unstructured text
- **Multiple Output Formats** — JSON (default), table, or CSV for easy scripting and data pipelines
- **Production-Ready** — Automatic retry on rate limits, comprehensive error handling, full TypeScript types

## Installation

### From Source

```shell
git clone https://github.com/your-org/specter-cli.git
cd specter-cli
npm install
npm run build
npm link
```

### Requirements

- Node.js >= 18.0.0
- A Specter API key ([get one here](https://app.tryspecter.com))

## Quick Start

### 1. Set Up Your API Key

Create a `.env` file in the project root:

```shell
cp .env.example .env
```

Add your Specter API key:

```
SPECTER_API_KEY=your-api-key-here
```

Alternatively, pass it directly via the `--api-key` flag:

```shell
specter companies search "Stripe" --api-key your-api-key
```

### 2. Verify Installation

```shell
specter --help
```

### 3. Try Your First Command

```shell
# Search for a company
specter companies search "Specter"

# Enrich a company by domain
specter companies enrich --domain tryspecter.com

# Get company details
specter companies get <company-id>
```

## Commands

### Companies

| Command | Description |
|---------|-------------|
| `specter companies enrich` | Enrich company data by identifier |
| `specter companies get <id>` | Get company by Specter ID |
| `specter companies similar <id>` | Find similar companies |
| `specter companies people <id>` | Get company team members |
| `specter companies search <query>` | Search companies by name/domain |

**Examples:**

```shell
# Enrich by domain (may return multiple if domain has aliases)
specter companies enrich --domain stripe.com

# Enrich by LinkedIn URL
specter companies enrich --linkedin-url https://linkedin.com/company/stripe

# Find similar companies, filtered by growth stage
specter companies similar comp_abc123 --growth-stage seed,early --limit 20

# Get engineering team members
specter companies people comp_abc123 --department Engineering --limit 50

# Quick company search
specter companies search "fintech payments"
```

### People

| Command | Description |
|---------|-------------|
| `specter people enrich` | Enrich person by LinkedIn |
| `specter people get <id>` | Get person by Specter ID |
| `specter people email <id>` | Get person's email address |
| `specter people find-by-email <email>` | Find person by email |

**Examples:**

```shell
# Enrich by LinkedIn URL
specter people enrich --linkedin-url https://linkedin.com/in/john-smith

# Get professional email
specter people email per_abc123 --type professional

# Reverse lookup
specter people find-by-email john@example.com
```

### Lists

| Command | Description |
|---------|-------------|
| `specter lists companies list` | List all company lists |
| `specter lists companies create <name>` | Create a company list |
| `specter lists companies get <id>` | Get list metadata |
| `specter lists companies results <id>` | Get companies in list |
| `specter lists companies add <id>` | Add companies to list |
| `specter lists companies remove <id>` | Remove companies from list |
| `specter lists companies delete <id>` | Delete a list |
| `specter lists people ...` | Same operations for people lists |

**Examples:**

```shell
# Create a new company list
specter lists companies create "Series A Targets" --company-ids id1,id2,id3

# Get list results with pagination
specter lists companies results abc-123 --page 0 --limit 100

# Filter for companies with new growth signals
specter lists companies results abc-123 --new-growth
```

### Saved Searches

| Command | Description |
|---------|-------------|
| `specter searches list` | List all saved searches |
| `specter searches delete <id>` | Delete a search |
| `specter searches companies get <id>` | Get company search details |
| `specter searches companies results <id>` | Get company search results |
| `specter searches people get <id>` | Get people search details |
| `specter searches people results <id>` | Get people search results |
| `specter searches talent get <id>` | Get talent search details |
| `specter searches talent results <id>` | Get talent signal results |
| `specter searches investor-interest get <id>` | Get investor interest details |
| `specter searches investor-interest results <id>` | Get investor interest results |

**Examples:**

```shell
# List all your saved searches
specter searches list --format table

# Get results from a company search with filters
specter searches companies results 12345 --new --new-funding --limit 50
```

### Signals

| Command | Description |
|---------|-------------|
| `specter talent get <id>` | Get talent signal details |
| `specter investor-interest get <id>` | Get investor interest signal |

### Entities

| Command | Description |
|---------|-------------|
| `specter entities search --text "..."` | Extract entities from text |
| `specter entities search --file <path>` | Extract entities from file |

**Examples:**

```shell
# Extract company/investor mentions from text
specter entities search --text "Sequoia Capital led the Series B for Acme Corp..."

# Process a file (max 1000 chars)
specter entities search --file ./article.txt
```

## Output Formats

All commands support three output formats via the `--format` flag:

| Format | Description | Use Case |
|--------|-------------|----------|
| `json` | JSON (default) | Programmatic access, piping to `jq` |
| `table` | ASCII table | Human-readable terminal output |
| `csv` | CSV | Spreadsheets, data import |

```shell
# JSON output (default)
specter companies search "Stripe"

# Table output
specter companies search "Stripe" --format table

# CSV output (pipe to file)
specter companies search "Stripe" --format csv > results.csv
```

## Global Options

| Option | Description |
|--------|-------------|
| `--api-key <key>` | Override `SPECTER_API_KEY` environment variable |
| `--format <format>` | Output format: `json`, `table`, `csv` |
| `--help` | Show help for any command |
| `--version` | Show CLI version |

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SPECTER_API_KEY` | Yes | Your Specter API key |
| `DEBUG_API_ERRORS` | No | Set to `true` for verbose error output |

### Rate Limits

The Specter API has a rate limit of 15 requests per second. The CLI automatically retries rate-limited requests (up to 3 times) with exponential backoff.

### Credits

Most API operations consume credits. The CLI displays credit usage in error messages when limits are reached. Monitor your usage at [app.tryspecter.com](https://app.tryspecter.com).

## Development

### Setup

```shell
git clone https://github.com/your-org/specter-cli.git
cd specter-cli
npm install
```

### Running in Development

```shell
# Run without building
npm run dev -- companies search "Specter"

# Or with tsx directly
npx tsx src/cli.ts companies search "Specter"
```

### Building

```shell
npm run build
```

### Testing

```shell
# Run unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run integration tests (requires SPECTER_API_KEY)
npm run test:integration

# Type checking
npm run type-check
```

### Project Structure

```
specter-cli/
├── src/
│   ├── cli.ts                 # CLI entry point
│   ├── api/
│   │   ├── client.ts          # HTTP client with retry logic
│   │   ├── errors.ts          # Error class hierarchy
│   │   ├── types.ts           # Zod schemas & TypeScript types
│   │   └── endpoints/         # API endpoint classes
│   ├── commands/              # CLI command handlers
│   ├── formatters/            # JSON, table, CSV formatters
│   └── utils/                 # Config, validation helpers
├── tests/
│   ├── unit/                  # Unit tests (mocked)
│   └── integration/           # Integration tests (live API)
└── docs/                      # API documentation
```

## API Documentation

Full API reference documentation is available in the `/docs` folder:

- [API Overview](docs/api-overview.md) — Authentication, errors, rate limits
- [Companies API](docs/companies-api.md) — Company enrichment and discovery
- [People API](docs/people-api.md) — People enrichment and lookup
- [Lists API](docs/lists-api.md) — List management
- [Searches API](docs/searches-api.md) — Saved search queries
- [Signals API](docs/signals-api.md) — Talent and investor interest signals

## Error Handling

The CLI provides clear, actionable error messages:

```shell
# Authentication error
Error: Invalid API key. Check your SPECTER_API_KEY environment variable.

# Rate limit (auto-retry)
Rate limited. Retrying in 1s... (attempt 2/3)

# Credit exhaustion
Error: Credit limit exceeded. Credits reset at 2024-01-15T00:00:00Z.

# Not found
Error: Company not found: comp_invalid123
```

## License

MIT — see [LICENSE](LICENSE) for details.

## Links

- [Specter Website](https://tryspecter.com)
- [Specter API Documentation](https://tryspecter.com/docs)
- [Report Issues](https://github.com/your-org/specter-cli/issues)
