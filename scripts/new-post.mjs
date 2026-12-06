#!/usr/bin/env node
// Create a new blog post in src/content/blog/ and open it in Zed if available.
//
//   npm run new-post                                   # prompts for details
//   npm run new-post -- "Route maps, reimagined" --tags "Release Notes, Tips" --mdx
//
// Options: --description "…"  --tags "a, b"  --mdx  --no-open

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline/promises';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const blogDir = join(root, 'src/content/blog');

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    description: { type: 'string', short: 'd' },
    tags: { type: 'string', short: 't' },
    mdx: { type: 'boolean', default: false },
    'no-open': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) {
  console.log(`Usage: npm run new-post -- ["Title"] [--description "…"] [--tags "a, b"] [--mdx] [--no-open]`);
  process.exit(0);
}

const slugify = (text) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Prompt only for what wasn't given on the command line.
let title = positionals.join(' ').trim();
let { description, tags: tagInput, mdx } = values;
const interactive = !title;

if (interactive) {
  let ask;
  let close = () => {};
  if (process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    ask = async (q) => (await rl.question(q)).trim();
    close = () => rl.close();
  } else {
    // Piped input: read every line up front, then answer prompts in order.
    const lines = [];
    for await (const line of createInterface({ input: process.stdin })) lines.push(line);
    ask = async (q) => {
      const answer = (lines.shift() ?? '').trim();
      console.log(`${q}${answer}`);
      return answer;
    };
  }

  title = await ask('Title: ');
  if (!title) {
    console.error('✗ A title is required.');
    process.exit(1);
  }
  description ??= await ask('Description (one sentence): ');
  tagInput ??= await ask('Tags (comma-separated, optional): ');
  if (!mdx) mdx = /^y/i.test(await ask('Use MDX for components? (y/N): '));
  close();
}

const slug = slugify(title);
if (!slug) {
  console.error('✗ Title must contain at least one letter or number.');
  process.exit(1);
}

const file = join(blogDir, `${slug}.${mdx ? 'mdx' : 'md'}`);
const clash = ['md', 'mdx'].map((ext) => join(blogDir, `${slug}.${ext}`)).find(existsSync);
if (clash) {
  console.error(`✗ A post with this slug already exists: ${relative(root, clash)}`);
  process.exit(1);
}

const tags = (tagInput ?? '').split(',').map((t) => t.trim()).filter(Boolean);

// JSON strings are valid YAML, so titles with colons or quotes stay safe.
const frontmatter = [
  '---',
  `title: ${JSON.stringify(title)}`,
  `description: ${JSON.stringify(description || 'TODO: one-sentence summary for the post list, RSS, and link previews.')}`,
  `pubDate: ${today()}`,
  `tags: ${JSON.stringify(tags)}`,
  'draft: true',
  '---',
].join('\n');

const imports = mdx
  ? `
import Callout from '../../components/mdx/Callout.astro';
import ScreenshotRow from '../../components/mdx/ScreenshotRow.astro';
`
  : '';

mkdirSync(blogDir, { recursive: true });
writeFileSync(file, `${frontmatter}\n${imports}\nWrite your post here.\n`);

console.log(`✓ Created ${relative(root, file)}`);
console.log(`  URL: /blog/${slug} (draft — set \`draft: false\` to publish)`);

// Open in Zed: prefer the `zed` CLI, fall back to the macOS app.
if (!values['no-open']) {
  const hasCli = spawnSync('zed', ['--version'], { stdio: 'ignore' }).status === 0;
  const hasApp = process.platform === 'darwin' && existsSync('/Applications/Zed.app');
  const [cmd, args] = hasCli ? ['zed', [root, file]] : hasApp ? ['open', ['-a', 'Zed', file]] : [];
  if (cmd) {
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
    console.log('  Opened in Zed.');
  }
}
