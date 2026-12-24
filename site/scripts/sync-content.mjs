// Build-time content integration. The canonical Markdown lives in ../docs and the curriculum data in
// ../curriculum; this copies the published parts into the folders Starlight and the pages read.
// Both destinations are generated and gitignored: never edit them by hand.
import fs from 'node:fs';
import path from 'node:path';

const site = path.resolve(import.meta.dirname, '..');
const root = path.resolve(site, '..');
const docsOut = path.join(site, 'src', 'content', 'docs');
const dataOut = path.join(site, 'src', 'generated');

// docs/templates and docs/brand are authoring material, not published pages.
const PUBLISHED = ['foundations', 'concepts', 'patterns', 'glossary', 'journal', 'method.md'];

fs.rmSync(docsOut, { recursive: true, force: true });
fs.mkdirSync(docsOut, { recursive: true });
let pages = 0;
for (const entry of PUBLISHED) {
  const from = path.join(root, 'docs', entry);
  if (!fs.existsSync(from)) continue;
  fs.cpSync(from, path.join(docsOut, entry), { recursive: true });
  pages += fs.statSync(from).isDirectory() ? fs.readdirSync(from, { recursive: true }).filter(f => f.endsWith('.md')).length : 1;
}

fs.rmSync(dataOut, { recursive: true, force: true });
fs.mkdirSync(dataOut, { recursive: true });
for (const file of ['catalog.json', 'prerequisites.json']) fs.copyFileSync(path.join(root, 'curriculum', file), path.join(dataOut, file));

// A project's public learning notes are published at /notes/<project-id>/.
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'curriculum', 'catalog.json'), 'utf8'));
let notes = 0;
for (const p of catalog.projects) {
  const file = p.lab.path && path.join(root, p.lab.path, 'LEARNINGS.md');
  if (!file || !fs.existsSync(file)) continue;
  fs.mkdirSync(path.join(docsOut, 'notes'), { recursive: true });
  fs.copyFileSync(file, path.join(docsOut, 'notes', `${p.id}.md`));
  notes++;
}
console.log(`sync-content: ${pages} doc pages, ${notes} project notes, curriculum data copied`);
