import chalk from 'chalk';
import { CogitMarkdown } from '../lib/markdown.js';

export default async function statusCommand() {
  const gold = chalk.hex('#F7C873');

  // Check if Cogit exists
  if (!CogitMarkdown.exists()) {
    console.log(chalk.red('\n✗ No Cogit found in this directory'));
    console.log(chalk.yellow('Initialize a Cogit first: cogit init "My Title"\n'));
    process.exit(1);
  }

  try {
    const cogit = CogitMarkdown.load();
    const stats = cogit.getStats();

    console.log(gold.bold('\n📊 Cogit Status\n'));

    console.log(gold('File: ') + chalk.dim(cogit.filePath));
    console.log(gold('Title: ') + chalk.dim(cogit.metadata.title));
    
    if (cogit.metadata.description) {
      console.log(gold('Description: ') + chalk.dim(cogit.metadata.description));
    }

    if (cogit.metadata.tags && cogit.metadata.tags.length > 0) {
      console.log(gold('Tags: ') + chalk.dim(cogit.metadata.tags.join(', ')));
    }

    console.log(gold('Visibility: ') + chalk.dim(cogit.metadata.private ? 'Private' : 'Public'));
    console.log(gold('Created: ') + chalk.dim(new Date(cogit.metadata.created_at).toLocaleString()));

    console.log(gold.bold('\n📝 Entries:'));
    console.log(chalk.dim('  Total: ' + stats.total_entries));
    
    Object.entries(stats.by_type).forEach(([type, count]) => {
      if (count > 0) {
        console.log(chalk.dim('  ' + type + ': ' + count));
      }
    });

    console.log('');

  } catch (error) {
    console.log(chalk.red('\nError: ' + error.message + '\n'));
    process.exit(1);
  }
}
