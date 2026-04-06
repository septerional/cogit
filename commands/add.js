import chalk from 'chalk';
import ora from 'ora';
import { CogitMarkdown, VALID_ENTRY_TYPES } from '../lib/markdown.js';

export default async function addCommand(entryType, content) {
  const gold = chalk.hex('#F7C873');

  // Check if Cogit exists
  if (!CogitMarkdown.exists()) {
    console.log(chalk.red('\n✗ No Cogit found in this directory'));
    console.log(chalk.yellow('Initialize a Cogit first: cogit init "My Title"\n'));
    process.exit(1);
  }

  // Validate entry type
  if (!VALID_ENTRY_TYPES.includes(entryType)) {
    console.log(chalk.red('\n✗ Invalid entry type: ' + entryType));
    console.log(chalk.yellow('Valid types: ' + VALID_ENTRY_TYPES.join(', ') + '\n'));
    process.exit(1);
  }

  const spinner = ora('Adding entry...').start();

  try {
    // Load Cogit
    const cogit = CogitMarkdown.load();

    // Add entry
    cogit.addEntry(entryType, content);

    // Save
    cogit.save();

    spinner.succeed(chalk.green('Entry added successfully!'));

    console.log(gold.bold('\n📝 Entry Details:'));
    console.log(gold('  Type: ' + entryType));
    console.log(chalk.dim('  Content: ' + (content.length > 100 ? content.substring(0, 100) + '...' : content)));
    console.log(chalk.dim('  File: ' + cogit.filePath));
    
    const stats = cogit.getStats();
    console.log(chalk.dim('  Total entries: ' + stats.total_entries + '\n'));

  } catch (error) {
    spinner.fail(chalk.red('Failed to add entry'));
    console.log(chalk.red('\nError: ' + error.message + '\n'));
    process.exit(1);
  }
}
