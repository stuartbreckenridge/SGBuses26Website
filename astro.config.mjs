// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { globSync } from 'node:fs';
import { dirname } from 'node:path';

// Directory index routes (e.g. /blog) are served at /blog/ — list them that way.
const indexDirs = new Set(
  globSync('**/index.{astro,md,mdx}', { cwd: 'src/pages' })
    .map((file) => `/${dirname(file)}`)
    .filter((dir) => dir !== '/.'),
);

export default defineConfig({
  site: 'https://singaporebuses.app',
  // 'preserve' emits privacy.html and blog/my-post.html (GitHub Pages serves
  // these at both /privacy and /privacy.html, so legacy links keep working),
  // but blog/index.astro → blog/index.html, served at /blog/. ('file' would
  // emit blog.html next to a blog/ folder, which GitHub Pages 404s.)
  build: { format: 'preserve' },
  // Keep whitespace between inline elements (chips, badges) as in the original hand-written HTML.
  compressHTML: false,
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const url = new URL(item.url);
        if (indexDirs.has(url.pathname)) url.pathname += '/';
        return { ...item, url: url.href };
      },
    }),
  ],
});
