import chalk from 'chalk';
import { CogitMarkdown } from '../lib/markdown.js';

export default async function logCommand(options) {
  const gold = chalk.hex('#F7C873');

  // Check if Cogit exists
  if (!CogitMarkdown.exists()) {
    console.log(chalk.red('\n✗ No Cogit found in this directory'));
    console.log(chalk.yellow('Initialize a Cogit first: cogit init "My Title"\n'));
    process.exit(1);
  }

  try {
    const cogit = CogitMarkdown.load();
    const limit = parseInt(options.number) || 10;

    if (cogit.entries.length === 0) {
      console.log(chalk.yellow('\nNo entries yet.\n'));
      return;
    }

    console.log(gold.bold('\n📜 Entry Log\n'));

    const entriesToShow = cogit.entries.slice(-limit).reverse();

    entriesToShow.forEach((entry, index) => {
      const icon = {
        progress: '✓',
        question: '?',
        synthesis: '💡',
        adjustment: '↻',
        resource: '📎'
      }[entry.type] || '•';

      const timestamp = entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Unknown';

      console.log(gold(icon + ' [' + entry.type + '] ') + chalk.dim(timestamp));
      
      const preview = entry.content.length > 80 
        ? entry.content.substring(0, 80) + '...' 
        : entry.content;
      
      console.log(chalk.dim('  ' + preview.split('\n')[0]));
      console.log('');
    });

    if (cogit.entries.length > limit) {
      console.log(chalk.dim('Showing ' + entriesToShow.length + ' of ' + cogit.entries.length + ' entries'));
      console.log(chalk.dim('Use -n to see more: cogit log -n 20\n'));
    }

  } catch (error) {
    console.log(chalk.red('\nError: ' + error.message + '\n'));
    process.exit(1);
  }
}
