import fs from 'fs-extra';
import yaml from 'js-yaml';
import path from 'path';

const VALID_ENTRY_TYPES = ['progress', 'question', 'synthesis', 'adjustment', 'resource'];

export class CogitMarkdown {
  constructor(filePath) {
    this.filePath = filePath;
    this.metadata = {};
    this.entries = [];
  }

  // Check if a Cogit file exists in current directory
  static exists() {
    const files = fs.readdirSync('.');
    return files.some(file => file.endsWith('.cogit.md'));
  }

  // Find Cogit file in current directory
  static findCogitFile() {
    const files = fs.readdirSync('.');
    const cogitFile = files.find(file => file.endsWith('.cogit.md'));
    return cogitFile || null;
  }

  // Load Cogit from file
  static load(filePath = null) {
    const file = filePath || CogitMarkdown.findCogitFile();
    
    if (!file) {
      throw new Error('No Cogit file found in current directory');
    }

    const content = fs.readFileSync(file, 'utf-8');
    const cogit = new CogitMarkdown(file);
    cogit.parse(content);
    return cogit;
  }

  // Parse Cogit markdown content
  parse(content) {
    const lines = content.split('\n');
    let inFrontmatter = false;
    let frontmatterLines = [];
    let currentEntry = null;
    let entryContent = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Handle frontmatter
      if (line.trim() === '---') {
        if (!inFrontmatter && i === 0) {
          inFrontmatter = true;
          continue;
        } else if (inFrontmatter) {
          inFrontmatter = false;
          this.metadata = yaml.load(frontmatterLines.join('\n')) || {};
          frontmatterLines = [];
          continue;
        }
      }

      if (inFrontmatter) {
        frontmatterLines.push(line);
        continue;
      }

      // Handle entry headers
      const entryMatch = line.match(/^## (progress|question|synthesis|adjustment|resource)$/i);
      if (entryMatch) {
        // Save previous entry
        if (currentEntry) {
          currentEntry.content = entryContent.join('\n').trim();
          this.entries.push(currentEntry);
        }

        // Start new entry
        currentEntry = {
          type: entryMatch[1].toLowerCase(),
          content: '',
          timestamp: new Date().toISOString()
        };
        entryContent = [];
        continue;
      }

      // Collect entry content
      if (currentEntry) {
        entryContent.push(line);
      }
    }

    // Save last entry
    if (currentEntry) {
      currentEntry.content = entryContent.join('\n').trim();
      this.entries.push(currentEntry);
    }
  }

  // Generate markdown content
  generate() {
    let content = '';

    // Add frontmatter
    content += '---\n';
    content += yaml.dump(this.metadata);
    content += '---\n\n';

    // Add title
    content += `# ${this.metadata.title || 'Untitled Cogit'}\n\n`;

    // Add description if exists
    if (this.metadata.description) {
      content += `${this.metadata.description}\n\n`;
    }

    // Add entries
    this.entries.forEach((entry, index) => {
      if (index > 0) content += '\n';
      content += `## ${entry.type}\n\n`;
      content += `${entry.content}\n\n`;
    });

    return content;
  }

  // Add a new entry
  addEntry(type, content) {
    if (!VALID_ENTRY_TYPES.includes(type)) {
      throw new Error(`Invalid entry type: ${type}. Valid types: ${VALID_ENTRY_TYPES.join(', ')}`);
    }

    this.entries.push({
      type,
      content,
      timestamp: new Date().toISOString()
    });
  }

  // Save to file
  save() {
    const content = this.generate();
    fs.writeFileSync(this.filePath, content, 'utf-8');
  }

  // Create a new Cogit file
  static create(title, options = {}) {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const filename = `${slug}.cogit.md`;

    if (fs.existsSync(filename)) {
      throw new Error(`Cogit file already exists: ${filename}`);
    }

    const cogit = new CogitMarkdown(filename);
    cogit.metadata = {
      title,
      description: options.description || '',
      tags: options.tags || [],
      private: options.private || false,
      created_at: new Date().toISOString(),
      protocol_version: '0.1'
    };

    cogit.save();
    return cogit;
  }

  // Get summary statistics
  getStats() {
    const stats = {
      total_entries: this.entries.length,
      by_type: {}
    };

    VALID_ENTRY_TYPES.forEach(type => {
      stats.by_type[type] = this.entries.filter(e => e.type === type).length;
    });

    return stats;
  }
}

export { VALID_ENTRY_TYPES };
