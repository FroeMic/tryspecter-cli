import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { SearchEndpoints } from '../api/endpoints/searches.js';
import {
  formatJson,
  formatSearchesTable,
  formatCompaniesTable,
  formatPeopleTable,
  formatTalentSignalsTable,
  formatInvestorInterestTable,
  formatCsv,
} from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createSearchesCommand(): Command {
  const searches = new Command('searches')
    .description('Query saved searches');

  // List all searches
  searches
    .command('list')
    .description('List all saved searches')
    .option('--type <type>', 'Filter by type: company, people, talent, investors')
    .action(async (options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      let result = await endpoints.getAll();

      if (options.type) {
        result = result.filter((s) => s.product_type === options.type);
      }

      if (format === 'table') {
        console.log(formatSearchesTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Delete search
  searches
    .command('delete <searchId>')
    .description('Delete a saved search')
    .action(async (searchId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      await endpoints.delete(parseInt(searchId, 10));
      console.log('Search deleted');
    });

  // Company searches
  const companiesSearches = new Command('companies')
    .description('Query company searches');

  companiesSearches
    .command('get <searchId>')
    .description('Get company search details')
    .action(async (searchId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getCompanySearchDetails(parseInt(searchId, 10));
      console.log(formatJson(result));
    });

  companiesSearches
    .command('results <searchId>')
    .description('Get company search results')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .option('--new', 'Only new companies')
    .option('--new-growth', 'Only with new growth changes')
    .option('--new-funding', 'Only with new funding changes')
    .action(async (searchId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getCompanySearchResults(
        parseInt(searchId, 10),
        {
          page: parseInt(options.page, 10),
          limit: parseInt(options.limit, 10),
          new: options.new,
          newGrowthHighlights: options.newGrowth,
          newFundingHighlights: options.newFunding,
        }
      );

      if (format === 'table') {
        console.log(formatCompaniesTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // People searches
  const peopleSearches = new Command('people')
    .description('Query people searches');

  peopleSearches
    .command('get <searchId>')
    .description('Get people search details')
    .action(async (searchId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getPeopleSearchDetails(parseInt(searchId, 10));
      console.log(formatJson(result));
    });

  peopleSearches
    .command('results <searchId>')
    .description('Get people search results')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .action(async (searchId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getPeopleSearchResults(
        parseInt(searchId, 10),
        {
          page: parseInt(options.page, 10),
          limit: parseInt(options.limit, 10),
        }
      );

      if (format === 'table') {
        console.log(formatPeopleTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Talent searches
  const talentSearches = new Command('talent')
    .description('Query talent signal searches');

  talentSearches
    .command('get <searchId>')
    .description('Get talent search details')
    .action(async (searchId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getTalentSearchDetails(parseInt(searchId, 10));
      console.log(formatJson(result));
    });

  talentSearches
    .command('results <searchId>')
    .description('Get talent search results')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .action(async (searchId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getTalentSearchResults(
        parseInt(searchId, 10),
        {
          page: parseInt(options.page, 10),
          limit: parseInt(options.limit, 10),
        }
      );

      if (format === 'table') {
        console.log(formatTalentSignalsTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Investor interest searches
  const investorSearches = new Command('investor-interest')
    .description('Query investor interest searches');

  investorSearches
    .command('get <searchId>')
    .description('Get investor interest search details')
    .action(async (searchId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getInvestorInterestSearchDetails(
        parseInt(searchId, 10)
      );
      console.log(formatJson(result));
    });

  investorSearches
    .command('results <searchId>')
    .description('Get investor interest search results')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .action(async (searchId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new SearchEndpoints(client);

      const result = await endpoints.getInvestorInterestSearchResults(
        parseInt(searchId, 10),
        {
          page: parseInt(options.page, 10),
          limit: parseInt(options.limit, 10),
        }
      );

      if (format === 'table') {
        console.log(formatInvestorInterestTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  searches.addCommand(companiesSearches);
  searches.addCommand(peopleSearches);
  searches.addCommand(talentSearches);
  searches.addCommand(investorSearches);

  return searches;
}
