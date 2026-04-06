import chalk from 'chalk';
import { CogitMarkdown } from '../lib/markdown.js';
import fs from 'fs-extra';

export default async function showCommand(options) {
  const gold = chalk.hex('#F7C873');

  // Check if Cogit exists
  if (!CogitMarkdown.exists()) {
    console.log(chalk.red('\n✗ No Cogit found in this directory'));
    console.log(chalk.yellow('Initialize a Cogit first: cogit init "My Title"\n'));
    process.exit(1);
  }

  try {
    const cogit = CogitMarkdown.load();

    // Show raw markdown if requested
    if (options.raw) {
      const content = fs.readFileSync(cogit.filePath, 'utf-8');
      console.log('\n' + content);
      return;
    }

    // Show formatted output
    console.log(gold.bold('\n# ' + cogit.metadata.title + '\n'));

    if (cogit.metadata.description) {
      console.log(chalk.dim(cogit.metadata.description + '\n'));
    }

    if (cogit.metadata.tags && cogit.metadata.tags.length > 0) {
      console.log(chalk.yellow('Tags: ' + cogit.metadata.tags.join(', ') + '\n'));
    }

    if (cogit.entries.length === 0) {
      console.log(chalk.dim('No entries yet. Add one with: cogit add progress "Your first update"\n'));
      return;
    }

    console.log(gold.bold('Entries:\n'));

    cogit.entries.forEach((entry, index) => {
      const icon = {
        progress: '✓',
        question: '?',
        synthesis: '💡',
        adjustment: '↻',
        resource: '📎'
      }[entry.type] || '•';

      console.log(gold(icon + ' ' + entry.type.toUpperCase()));
      console.log(chalk.dim('  ' + entry.content.split('\n').join('\n  ') + '\n'));
    });

  } catch (error) {
    console.log(chalk.red('\nError: ' + error.message + '\n'));
    process.exit(1);
  }
}
