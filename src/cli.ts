#!/usr/bin/env node
import { Command } from 'commander';
import { createCompaniesCommand } from './commands/companies.js';
import { createPeopleCommand } from './commands/people.js';
import { createListsCommand } from './commands/lists.js';
import { createSearchesCommand } from './commands/searches.js';
import { createTalentCommand } from './commands/talent.js';
import { createInvestorInterestCommand } from './commands/investor-interest.js';
import { createEntitiesCommand } from './commands/entities.js';

const program = new Command();

program
  .name('specter')
  .description('CLI for the Specter API - company and people intelligence')
  .version('0.1.0');

// Global options
program.option('--api-key <key>', 'Override SPECTER_API_KEY environment variable');
program.option(
  '--format <format>',
  'Output format: json, table, csv',
  'json'
);

// Register commands
program.addCommand(createCompaniesCommand());
program.addCommand(createPeopleCommand());
program.addCommand(createListsCommand());
program.addCommand(createSearchesCommand());
program.addCommand(createTalentCommand());
program.addCommand(createInvestorInterestCommand());
program.addCommand(createEntitiesCommand());

// Error handling
program.exitOverride();

try {
  await program.parseAsync(process.argv);
} catch (error) {
  if (error instanceof Error) {
    // Don't print for help/version output
    if (
      error.message.includes('outputHelp') ||
      error.message.includes('version')
    ) {
      process.exit(0);
    }
    // Don't print help errors from commander
    if (error.message.includes('commander')) {
      process.exit(1);
    }
    console.error(`Error: ${error.message}`);
    if (process.env.DEBUG_API_ERRORS === 'true') {
      console.error(error.stack);
    }
    process.exit(1);
  }
  throw error;
}
