import { Command } from 'commander';
import { SpecterClient } from '../api/client.js';
import { InvestorInterestEndpoints } from '../api/endpoints/signals.js';
import { formatJson, formatInvestorInterestTable, formatCsv } from '../formatters/index.js';

function getGlobalOptions(cmd: Command): { apiKey?: string; format: string } {
  const opts = cmd.optsWithGlobals();
  return {
    apiKey: opts.apiKey as string | undefined,
    format: (opts.format as string) ?? 'json',
  };
}

export function createInvestorInterestCommand(): Command {
  const investorInterest = new Command('investor-interest')
    .description('Investor interest signals lookup');

  investorInterest
    .command('get <signalId>')
    .description('Get investor interest signal by ID')
    .action(async (signalId: string, _options, cmd) => {
      const { apiKey, format } = getGlobalOptions(cmd);
      const client = new SpecterClient(apiKey);
      const endpoints = new InvestorInterestEndpoints(client);

      const result = await endpoints.getById(signalId);

      if (format === 'table') {
        console.log(formatInvestorInterestTable([result]));
      } else if (format === 'csv') {
        console.log(formatCsv([result as Record<string, unknown>]));
      } else {
        console.log(formatJson(result));
      }
    });

  return investorInterest;
}
