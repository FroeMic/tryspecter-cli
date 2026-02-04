import { Command } from 'commander';
import { readFileSync } from 'fs';
import { SpecterClient } from '../api/client.js';
import { EntityEndpoints } from '../api/endpoints/entities.js';
import { formatJson, formatEntityMatchTable, formatCsv } from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createEntitiesCommand(): Command {
  const entities = new Command('entities')
    .description('Entity extraction from text');

  entities
    .command('search')
    .description('Extract company and investor entities from text')
    .option('--text <text>', 'Text to analyze (max 1000 chars)')
    .option('--file <path>', 'Read text from file')
    .action(async (options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);

      let text: string;
      if (options.file) {
        text = readFileSync(options.file, 'utf-8');
      } else if (options.text) {
        text = options.text;
      } else {
        console.error('Error: Either --text or --file is required');
        process.exit(1);
      }

      if (text.length > 1000) {
        console.error('Error: Text exceeds 1000 character limit');
        console.error(`Current length: ${text.length} characters`);
        process.exit(1);
      }

      const client = new SpecterClient(apiKey);
      const endpoints = new EntityEndpoints(client);

      const result = await endpoints.textSearch(text);

      if (result.length === 0) {
        console.log('No entities found');
        process.exit(0);
      }

      if (format === 'table') {
        console.log(formatEntityMatchTable(result));
      } else if (format === 'csv') {
        console.log(formatCsv(result as Record<string, unknown>[]));
      } else {
        console.log(formatJson(result));
      }
    });

  return entities;
}
