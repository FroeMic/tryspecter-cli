import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { ListEndpoints } from '../api/endpoints/lists.js';
import {
  formatJson,
  formatCompanyListsTable,
  formatPeopleListsTable,
  formatCompaniesTable,
  formatPeopleTable,
  formatCsv,
} from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createListsCommand(): Command {
  const lists = new Command('lists')
    .description('Manage company and people lists');

  // Company lists subcommand
  const companiesLists = new Command('companies')
    .description('Manage company lists');

  companiesLists
    .command('list')
    .description('List all company lists')
    .action(async (_options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const result = await endpoints.getCompanyLists();

      if (format === 'table') {
        console.log(formatCompanyListsTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  companiesLists
    .command('create <name>')
    .description('Create a new company list')
    .option('--company-ids <ids>', 'Initial company IDs (comma-separated)')
    .option('--public', 'Make list visible to team')
    .action(async (name: string, options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const companyIds = options.companyIds
        ? options.companyIds.split(',')
        : undefined;

      const listId = await endpoints.createCompanyList({
        name,
        company_ids: companyIds,
        is_public: options.public,
      });

      console.log(`Created list: ${listId}`);
    });

  companiesLists
    .command('get <listId>')
    .description('Get company list metadata')
    .action(async (listId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const result = await endpoints.getCompanyList(listId);
      console.log(formatJson(result));
    });

  companiesLists
    .command('results <listId>')
    .description('Get companies in a list')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .option('--new-growth', 'Only companies with new growth changes')
    .option('--new-funding', 'Only companies with new funding changes')
    .action(async (listId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const result = await endpoints.getCompanyListResults(listId, {
        page: parseInt(options.page, 10),
        limit: parseInt(options.limit, 10),
        newGrowthHighlights: options.newGrowth,
        newFundingHighlights: options.newFunding,
      });

      if (format === 'table') {
        console.log(formatCompaniesTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  companiesLists
    .command('add <listId>')
    .description('Add companies to a list')
    .requiredOption('--ids <ids>', 'Company IDs to add (comma-separated)')
    .action(async (listId: string, options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      await endpoints.modifyCompanyList(listId, {
        add_ids: options.ids.split(','),
      });

      console.log('Companies added to list');
    });

  companiesLists
    .command('remove <listId>')
    .description('Remove companies from a list')
    .requiredOption('--ids <ids>', 'Company IDs to remove (comma-separated)')
    .action(async (listId: string, options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      await endpoints.modifyCompanyList(listId, {
        delete_ids: options.ids.split(','),
      });

      console.log('Companies removed from list');
    });

  companiesLists
    .command('delete <listId>')
    .description('Delete a company list')
    .action(async (listId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      await endpoints.deleteCompanyList(listId);
      console.log('List deleted');
    });

  // People lists subcommand
  const peopleLists = new Command('people')
    .description('Manage people lists');

  peopleLists
    .command('list')
    .description('List all people lists')
    .action(async (_options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const result = await endpoints.getPeopleLists();

      if (format === 'table') {
        console.log(formatPeopleListsTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  peopleLists
    .command('create <name>')
    .description('Create a new people list')
    .option('--people-ids <ids>', 'Initial person IDs (comma-separated)')
    .option('--public', 'Make list visible to team')
    .action(async (name: string, options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const peopleIds = options.peopleIds
        ? options.peopleIds.split(',')
        : undefined;

      const listId = await endpoints.createPeopleList({
        name,
        people_ids: peopleIds,
        is_public: options.public,
      });

      console.log(`Created list: ${listId}`);
    });

  peopleLists
    .command('results <listId>')
    .description('Get people in a list')
    .option('--page <n>', 'Page number', '0')
    .option('--limit <n>', 'Results per page', '50')
    .action(async (listId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      const result = await endpoints.getPeopleListResults(listId, {
        page: parseInt(options.page, 10),
        limit: parseInt(options.limit, 10),
      });

      if (format === 'table') {
        console.log(formatPeopleTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  peopleLists
    .command('delete <listId>')
    .description('Delete a people list')
    .action(async (listId: string, _options, cmd) => {
      const { apiKey } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new ListEndpoints(client);

      await endpoints.deletePeopleList(listId);
      console.log('List deleted');
    });

  lists.addCommand(companiesLists);
  lists.addCommand(peopleLists);

  return lists;
}
