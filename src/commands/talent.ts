import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { TalentEndpoints } from '../api/endpoints/signals.js';
import { formatJson, formatTalentSignalsTable, formatCsv } from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createTalentCommand(): Command {
  const talent = new Command('talent')
    .description('Talent signals lookup');

  talent
    .command('get <signalId>')
    .description('Get talent signal by ID')
    .action(async (signalId: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new TalentEndpoints(client);

      const result = await endpoints.getById(signalId);

      if (format === 'table') {
        console.log(formatTalentSignalsTable([result]));
      } else if (format === 'csv') {
        console.log(formatCsv([result as Record<string, unknown>]));
      } else {
        console.log(formatJson(result));
      }
    });

  return talent;
}
