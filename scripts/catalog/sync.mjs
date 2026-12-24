#!/usr/bin/env node
// Usage: node scripts/catalog/sync.mjs [--upstream <dir>] [--live] [--write]
// Dry run by default: prints what would change. --write updates curriculum/catalog.json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { readUpstream, mergeCatalog, compareLiveCatalog, SITE } from './lib.mjs';

const args = process.argv.slice(2);
const option = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const root = path.resolve(import.meta.dirname, '..', '..');
const upstreamDir = path.resolve(root, option('--upstream') ?? '.upstream/ai-engineering-from-scratch');
const catalogFile = path.join(root, 'curriculum', 'catalog.json');
// Local calendar date, so a late-evening capture is not stamped with tomorrow's UTC date.
const today = new Date().toLocaleDateString('en-CA');

if (!fs.existsSync(path.join(upstreamDir, 'projects'))) {
  console.error(`No upstream checkout at ${upstreamDir}. See curriculum/README.md for the clone command.`);
  process.exit(2);
}
const [commit, commitDate] = execFileSync('git', ['-C', upstreamDir, 'log', '-1', '--format=%H %cI'], { encoding: 'utf8' }).trim().split(' ');
const existing = fs.existsSync(catalogFile) ? JSON.parse(fs.readFileSync(catalogFile, 'utf8')) : null;
const snapshot = readUpstream(upstreamDir, { commit, commitDate });
const { catalog, report } = mergeCatalog(existing, snapshot, { capturedOn: today });

if (args.includes('--live')) {
  const response = await fetch(`${SITE}/projects-data.js`, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`live catalog: HTTP ${response.status}`);
  catalog.upstream.liveCatalog = compareLiveCatalog(await response.text(), snapshot, today);
}

const count = a => catalog.projects.filter(p => p.upstream.availability === a).length;
console.log(`upstream ${commit.slice(0, 7)} (${commitDate}): ${count('ready')} ready, ${count('planned')} planned, ${count('removed')} removed`);
for (const [key, label] of [['added', 'new'], ['changed', 'changed upstream'], ['released', 'planned -> ready'], ['removed', 'gone upstream (kept)'], ['orphanedStageProgress', 'stage progress whose stage id no longer exists']]) {
  if (report[key].length) console.log(`${label} (${report[key].length}): ${report[key].join(', ')}`);
}
console.log(`unchanged: ${report.unchanged}`);
if (catalog.upstream.liveCatalog) {
  const live = catalog.upstream.liveCatalog;
  console.log(`live site (generated ${live.generated}): ${live.ready} ready, ${live.planned} planned, ${live.matchesRepository ? 'matches' : 'DIFFERS: ' + live.mismatches.join(', ')}`);
}
const unmapped = catalog.projects.filter(p => !p.lab.modules.length).map(p => p.id);
if (unmapped.length) console.log(`needs module mapping (${unmapped.length}): ${unmapped.join(', ')}`);

if (args.includes('--write')) {
  fs.writeFileSync(catalogFile, JSON.stringify(catalog, null, 2) + '\n');
  console.log(`wrote ${path.relative(root, catalogFile)}`);
} else {
  console.log('dry run: nothing written. Re-run with --write to apply.');
}
