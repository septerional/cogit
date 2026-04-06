import chalk from 'chalk';
import ora from 'ora';
import { CogitMarkdown } from '../lib/markdown.js';
import { printLogo } from '../lib/logo.js';

export default async function initCommand(title, options) {
  const gold = chalk.hex('#F7C873');

  // Show logo
  printLogo();
  console.log(gold.bold('📝 Cogit CLI - Initialize\n'));

  // Check if Cogit already exists
  if (CogitMarkdown.exists()) {
    const existingFile = CogitMarkdown.findCogitFile();
    console.log(chalk.red('✗ A Cogit already exists in this directory: ' + existingFile));
    console.log(chalk.yellow('Use a different directory or delete the existing Cogit.\n'));
    process.exit(1);
  }

  // Get title
  if (!title) {
    console.log(chalk.red('✗ Title is required'));
    console.log(chalk.yellow('Usage: cogit init "My Cogit Title"\n'));
    process.exit(1);
  }

  const spinner = ora('Creating Cogit...').start();

  try {
    // Parse tags if provided
    const tags = options.tags ? options.tags.split(',').map(t => t.trim()) : [];

    // Create Cogit
    const cogit = CogitMarkdown.create(title, {
      description: options.description || '',
      tags,
      private: options.private || false
    });

    spinner.succeed(chalk.green('Cogit created successfully!'));

    console.log(gold.bold('\n📂 Cogit Details:'));
    console.log(gold('  File: ' + cogit.filePath));
    console.log(gold('  Title: ' + title));
    
    if (options.description) {
      console.log(chalk.dim('  Description: ' + options.description));
    }
    
    if (tags.length > 0) {
      console.log(chalk.dim('  Tags: ' + tags.join(', ')));
    }
    
    console.log(chalk.dim('  Visibility: ' + (options.private ? 'Private' : 'Public')));

    console.log(gold.bold('\n✨ Next steps:'));
    console.log(gold('  • Add entries: cogit add progress "Your progress update"'));
    console.log(gold('  • View status: cogit status'));
    console.log(gold('  • Show cogit: cogit show\n'));

  } catch (error) {
    spinner.fail(chalk.red('Failed to create Cogit'));
    console.log(chalk.red('\nError: ' + error.message + '\n'));
    process.exit(1);
  }
}
