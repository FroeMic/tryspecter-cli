import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { CompanyEndpoints } from '../api/endpoints/companies.js';
import {
  formatJson,
  formatCompaniesTable,
  formatCompanySearchTable,
  formatCompanyPeopleTable,
  formatCsv,
} from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createCompaniesCommand(): Command {
  const companies = new Command('companies')
    .description('Company enrichment and lookup');

  // Enrich
  companies
    .command('enrich')
    .description('Enrich company data by identifier')
    .option('--domain <domain>', 'Company domain')
    .option('--website <url>', 'Company website URL')
    .option('--linkedin-url <url>', 'LinkedIn company URL')
    .option('--linkedin-id <id>', 'LinkedIn company ID')
    .option('--crunchbase-url <url>', 'Crunchbase URL')
    .action(async (options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new CompanyEndpoints(client);

      const params: Record<string, string> = {};
      if (options.domain) params.domain = options.domain;
      if (options.website) params.website_url = options.website;
      if (options.linkedinUrl) params.linkedin_url = options.linkedinUrl;
      if (options.linkedinId) params.linkedin_id = options.linkedinId;
      if (options.crunchbaseUrl) params.crunchbase_url = options.crunchbaseUrl;

      if (Object.keys(params).length === 0) {
        console.error('Error: At least one identifier is required');
        console.error('Use --domain, --website, --linkedin-url, --linkedin-id, or --crunchbase-url');
        process.exit(1);
      }

      const result = await endpoints.enrich(params);

      if (format === 'table') {
        console.log(formatCompaniesTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Get by ID
  companies
    .command('get <companyId>')
    .description('Get company details by Specter ID')
    .action(async (companyId: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new CompanyEndpoints(client);

      const result = await endpoints.getById(companyId);

      if (format === 'table') {
        console.log(formatCompaniesTable([result]));
      } else if (format === 'csv') {
        console.log(formatCsv([result as Record<string, unknown>]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Similar companies
  companies
    .command('similar <companyId>')
    .description('Find similar companies')
    .option('--growth-stage <stages>', 'Filter by growth stage (comma-separated)')
    .option('--limit <n>', 'Max results (default: 100)', '100')
    .action(async (companyId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new CompanyEndpoints(client);

      const growthStage = options.growthStage
        ? options.growthStage.split(',')
        : undefined;

      const result = await endpoints.getSimilar(companyId, {
        growth_stage: growthStage,
        limit: parseInt(options.limit, 10),
      });

      if (format === 'json') {
        console.log(formatJson(result));
      } else {
        console.log('Similar Company IDs:');
        result.forEach((id) => console.log(`  ${id}`));
      }
    });

  // Company people
  companies
    .command('people <companyId>')
    .description('Get team members of a company')
    .option('--founders', 'Only founders')
    .option('--ceo', 'Only CEO')
    .option('--department <dept>', 'Filter by department')
    .option('--page <n>', 'Page number (0-indexed)', '0')
    .option('--limit <n>', 'Results per page', '50')
    .action(async (companyId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new CompanyEndpoints(client);

      const result = await endpoints.getPeople(companyId, {
        founders: options.founders,
        ceo: options.ceo,
        department: options.department,
        page: parseInt(options.page, 10),
        limit: parseInt(options.limit, 10),
      });

      if (format === 'table') {
        console.log(formatCompanyPeopleTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Search
  companies
    .command('search <query>')
    .description('Search companies by name or domain')
    .action(async (query: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new CompanyEndpoints(client);

      const result = await endpoints.search(query);

      if (format === 'table') {
        console.log(formatCompanySearchTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  return companies;
}
