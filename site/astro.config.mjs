// @ts-check
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';

// GitHub Pages project site: https://hazeliscoding.github.io/ai-engineering-lab/
const SITE = 'https://hazeliscoding.github.io';
const BASE = '/ai-engineering-lab';
const REPO = 'https://github.com/hazeliscoding/ai-engineering-lab';
const CONTENT = fileURLToPath(new URL('./src/content/docs/', import.meta.url));

/**
 * The canonical docs link to each other with relative `.md` paths, so they also work on GitHub.
 * This turns those into site URLs, and gives root-relative links (`/projects/x/`) the Pages base path.
 * A link it cannot resolve is left as written, and the post-build link check reports it.
 */
function rehypeSiteLinks() {
  return (tree, file) => {
    const source = file.path ?? file.history?.[0];
    const walk = node => {
      const href = node.tagName === 'a' ? node.properties?.href : undefined;
      if (typeof href === 'string') node.properties.href = rewrite(href, source);
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
function rewrite(href, source) {
  if (href.startsWith('/') && !href.startsWith('//')) return href === BASE || href.startsWith(`${BASE}/`) ? href : BASE + href;
  const match = href.match(/^([^:?#]+\.md)(#.*)?$/);
  if (!match || !source) return href;
  const target = path.resolve(path.dirname(source), match[1]);
  const relative = path.relative(CONTENT, target);
  if (relative.startsWith('..') || !fs.existsSync(target)) return href;
  const slug = relative.split(path.sep).join('/').replace(/\.md$/, '').replace(/(^|\/)index$/, '');
  return `${BASE}/${slug ? `${slug}/` : ''}${match[2] ?? ''}`;
}

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  markdown: { processor: unified({ rehypePlugins: [rehypeSiteLinks] }) },
  integrations: [
    starlight({
      title: 'AI Engineering Lab',
      description: 'Learn it. Build it. Understand it. A public notebook of learning AI engineering from first principles, with every claim backed by a check.',
      social: [{ icon: 'github', label: 'Source on GitHub', href: REPO }],
      customCss: ['./src/styles/theme.css'],
      components: {
        Footer: './src/components/Footer.astro',
        PageTitle: './src/components/PageTitle.astro',
      },
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: {
        themes: ['github-dark-default', 'github-light-default'],
        // Wrap long lines so nothing hides behind a scrollbar on narrow screens; copying keeps the original lines.
        defaultProps: { wrap: true },
        styleOverrides: { borderRadius: '10px', codeFontSize: '0.875rem', frames: { shadowColor: 'transparent' } },
      },
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Home', link: '/' },
            { label: 'Learning path', link: '/path/' },
            { label: 'Project catalog', link: '/projects/' },
            { label: 'How this lab works', slug: 'method' },
          ],
        },
        { label: 'Foundations', items: [{ autogenerate: { directory: 'foundations' } }] },
        {
          label: 'Library',
          items: [
            { label: 'Concept library', link: '/concepts/' },
            { label: 'Glossary', slug: 'glossary' },
          ],
        },
        { label: 'Journal', items: [{ label: 'All entries', link: '/journal/' }] },
      ],
    }),
  ],
});
