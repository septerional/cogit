#!/usr/bin/env node

import { program } from 'commander';
import initCommand from '../commands/init.js';
import addCommand from '../commands/add.js';
import showCommand from '../commands/show.js';
import statusCommand from '../commands/status.js';
import logCommand from '../commands/log.js';
import { printLogo } from '../lib/logo.js';

// Show logo if no arguments or just --help
if (process.argv.length === 2 || process.argv.includes('--help') || process.argv.includes('-h')) {
  printLogo();
}

program
  .name('cogit')
  .description('Cogit CLI - Local-first tool for managing Cogits offline')
  .version('0.1.0');

// Commands
program
  .command('init [title]')
  .description('Initialize a new Cogit in the current directory')
  .option('-d, --description <text>', 'Cogit description')
  .option('-t, --tags <tags>', 'Comma-separated tags')
  .option('--private', 'Make the Cogit private')
  .action(initCommand);

program
  .command('add <type> <content>')
  .description('Add an entry to this Cogit (types: progress, question, synthesis, adjustment, resource)')
  .action(addCommand);

program
  .command('show')
  .description('Display the current Cogit')
  .option('--raw', 'Show raw markdown')
  .action(showCommand);

program
  .command('status')
  .description('Show the status of the current Cogit')
  .action(statusCommand);

program
  .command('log')
  .description('Show entry history')
  .option('-n, --number <count>', 'Number of entries to show', '10')
  .action(logCommand);

program.parse();
