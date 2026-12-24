// Post-build link check over dist/: every internal href/src must resolve to a built file, every #fragment
// to an id on the target page, and every root-relative URL must carry the Pages base path.
// External links are not fetched (network checks are flaky in CI); they are counted only.
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/ai-engineering-lab';
const dist = path.resolve(import.meta.dirname, '..', 'dist');
const pages = fs.readdirSync(dist, { recursive: true }).filter(f => f.endsWith('.html')).map(f => path.join(dist, f));
const html = new Map(pages.map(f => [f, fs.readFileSync(f, 'utf8')]));
const ids = file => new Set([...html.get(file).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const idCache = new Map();

function resolveTarget(urlPath) {
  const local = path.join(dist, decodeURIComponent(urlPath.slice(BASE.length)));
  for (const candidate of [local, path.join(local, 'index.html')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const problems = [];
let internal = 0, external = 0;
for (const [file, text] of html) {
  const from = '/' + path.relative(dist, file).split(path.sep).join('/');
  for (const [, raw] of text.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const url = raw.replaceAll('&amp;', '&');
    if (/^(https?:)?\/\//.test(url)) { external++; continue; }
    if (/^(mailto|tel|data|javascript):/.test(url) || url === '') continue;
    internal++;
    const [pathPart, hash] = url.split('#');
    let target = file;
    if (pathPart) {
      const absolute = pathPart.startsWith('/') ? pathPart.split('?')[0] : new URL(pathPart, `https://x${BASE}${from}`).pathname;
      if (!absolute.startsWith(`${BASE}/`) && absolute !== BASE) { problems.push(`${from}: ${url} is missing the base path ${BASE}`); continue; }
      target = resolveTarget(absolute);
      if (!target) { problems.push(`${from}: ${url} does not resolve to a built file`); continue; }
    }
    if (hash && target.endsWith('.html')) {
      if (!idCache.has(target)) idCache.set(target, ids(target));
      if (!idCache.get(target).has(decodeURIComponent(hash))) problems.push(`${from}: ${url} points to a missing #${hash}`);
    }
  }
  // JSX-style templates drop the space at a line break next to a link ("the<a>x</a>catalog"); catch it in the output.
  for (const [glued] of text.matchAll(/\w<a\s[^>]*>[^<]{0,40}|[^<>]{0,20}<\/a>\w/g)) problems.push(`${from}: missing space around a link: ${glued.replace(/\s+/g, ' ')}`);
}
console.log(`check-links: ${pages.length} pages, ${internal} internal links checked, ${external} external links not fetched`);
if (problems.length) {
  console.error([...new Set(problems)].map(p => `broken: ${p}`).join('\n'));
  process.exit(1);
}
console.log('ok');
