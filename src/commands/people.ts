import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { PeopleEndpoints } from '../api/endpoints/people.js';
import { formatJson, formatPeopleTable, formatCsv } from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createPeopleCommand(): Command {
  const people = new Command('people')
    .description('People enrichment and lookup');

  // Enrich
  people
    .command('enrich')
    .description('Enrich person data by LinkedIn identifier')
    .option('--linkedin-url <url>', 'LinkedIn profile URL')
    .option('--linkedin-id <id>', 'LinkedIn profile ID (alphanumeric)')
    .option('--linkedin-num-id <id>', 'LinkedIn numeric member ID')
    .option('--linkedin-urn <urn>', 'LinkedIn URN')
    .action(async (options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new PeopleEndpoints(client);

      const params: Record<string, string | number> = {};
      if (options.linkedinUrl) params.linkedin_url = options.linkedinUrl;
      if (options.linkedinId) params.linkedin_id = options.linkedinId;
      if (options.linkedinNumId) params.linkedin_num_id = parseInt(options.linkedinNumId, 10);
      if (options.linkedinUrn) params.linkedin_urn = parseInt(options.linkedinUrn, 10);

      if (Object.keys(params).length === 0) {
        console.error('Error: At least one LinkedIn identifier is required');
        process.exit(1);
      }

      const result = await endpoints.enrich(params);

      if ('status' in result) {
        console.log('Person queued for enrichment. Check back in up to 24 hours.');
        console.log(formatJson(result));
      } else {
        if (format === 'table') {
          console.log(formatPeopleTable([result]));
        } else if (format === 'csv') {
          console.log(formatCsv([result as Record<string, unknown>]));
        } else {
          console.log(formatJson(result));
        }
      }
    });

  // Get by ID
  people
    .command('get <personId>')
    .description('Get person details by Specter ID')
    .action(async (personId: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new PeopleEndpoints(client);

      const result = await endpoints.getById(personId);

      if (format === 'table') {
        console.log(formatPeopleTable([result]));
      } else if (format === 'csv') {
        console.log(formatCsv([result as Record<string, unknown>]));
      } else {
        console.log(formatJson(result));
      }
    });

  // Get email
  people
    .command('email <personId>')
    .description('Get person email address')
    .option('--type <type>', 'Email type: professional or personal')
    .action(async (personId: string, options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new PeopleEndpoints(client);

      const result = await endpoints.getEmail(personId, options.type);

      if (result === null) {
        console.log('No email available for this person');
        process.exit(0);
      }

      if (format === 'json') {
        console.log(formatJson(result));
      } else {
        console.log(`${result.type}: ${result.email}`);
      }
    });

  // Find by email
  people
    .command('find-by-email <email>')
    .description('Find person by email address')
    .action(async (email: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new PeopleEndpoints(client);

      const result = await endpoints.findByEmail(email);

      if (result === null) {
        console.log('No person found for this email');
        process.exit(0);
      }

      if (format === 'json') {
        console.log(formatJson(result));
      } else {
        console.log(`Person ID: ${result.person_id}`);
        console.log(`Name: ${result.first_name} ${result.last_name}`);
        console.log(`LinkedIn: ${result.linkedin_url}`);
        console.log(`Company ID: ${result.company_id}`);
        console.log(`Confidence: ${result.score}/10`);
      }
    });

  return people;
}
