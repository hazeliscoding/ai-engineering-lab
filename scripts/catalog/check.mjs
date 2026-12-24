#!/usr/bin/env node
// Validates curriculum/catalog.json and curriculum/prerequisites.json. Exit code 1 on any error.
// Progress claims must point at evidence: that rule lives here so it cannot erode in prose.
import fs from 'node:fs';
import path from 'node:path';
import { STATUSES } from './lib.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const catalog = read('curriculum/catalog.json');
const curriculum = read('curriculum/prerequisites.json');
const errors = [];
const fail = message => errors.push(message);

const LANGUAGES = new Set(['csharp', 'python', 'typescript', 'rust', 'go']);
const VALIDATIONS = new Set(['upstream-grader', 'local-parity-tests', 'upstream-grader+local-parity-tests']);
const MODULE_STATUSES = new Set(['planned', 'available', 'underway', 'verified', 'placed-out']);
const STAGE_STATUSES = new Set(['not-started', 'in-progress', 'verified']);

// Modules: known areas, known prerequisites, no cycles, real upstream lessons, real pages.
const areas = new Set(curriculum.areas.map(a => a.id));
const modules = new Map(curriculum.modules.map(m => [m.id, m]));
if (modules.size !== curriculum.modules.length) fail('prerequisites: duplicate module ids');
const lessons = new Set(catalog.upstream.phases.flatMap(ph => [`phases/${ph.id}`, ...ph.lessons.map(l => `phases/${ph.id}/${l.id}`)]));
for (const m of curriculum.modules) {
  if (!areas.has(m.area)) fail(`module ${m.id}: unknown area ${m.area}`);
  if (!MODULE_STATUSES.has(m.status)) fail(`module ${m.id}: unknown status ${m.status}`);
  for (const r of m.requires) if (!modules.has(r)) fail(`module ${m.id}: requires unknown module ${r}`);
  for (const l of m.upstreamLessons) if (!lessons.has(l)) fail(`module ${m.id}: upstream lesson not in catalog snapshot: ${l}`);
  if (m.page && !fs.existsSync(path.join(root, 'docs', `${m.page}.md`))) fail(`module ${m.id}: page docs/${m.page}.md does not exist`);
  if (m.status !== 'planned' && !m.page) fail(`module ${m.id}: status ${m.status} needs a written page`);
}
const visiting = new Set(), done = new Set();
const visit = (id, trail) => {
  if (done.has(id) || !modules.has(id)) return;
  if (visiting.has(id)) { fail(`prerequisite cycle: ${[...trail, id].join(' -> ')}`); return; }
  visiting.add(id);
  for (const r of modules.get(id).requires) visit(r, [...trail, id]);
  visiting.delete(id); done.add(id);
};
for (const id of modules.keys()) visit(id, []);

// Projects: valid lab fields, upstream references resolve, and status claims carry evidence.
const ids = new Set(catalog.projects.map(p => p.id));
if (ids.size !== catalog.projects.length) fail('catalog: duplicate project ids');
for (const p of catalog.projects) {
  const { lab, upstream } = p;
  const where = `project ${p.id}`;
  if (!STATUSES.includes(lab.status)) fail(`${where}: unknown status ${lab.status}`);
  if (upstream.availability === 'planned' && lab.status !== 'planned-upstream') fail(`${where}: upstream has not released it, so it can only be planned-upstream`);
  if (upstream.availability === 'ready' && lab.status === 'planned-upstream') fail(`${where}: upstream released it; status should move to not-started`);
  if (!lab.modules.length) fail(`${where}: not mapped to any module (see curriculum/README.md, step 4)`);
  for (const m of lab.modules) if (!modules.has(m)) fail(`${where}: unknown module ${m}`);
  for (const pre of upstream.prerequisiteProjects) if (!ids.has(pre)) fail(`${where}: prerequisite project ${pre} is not in the catalog`);
  if (!lab.language.choice.length || lab.language.choice.some(l => !LANGUAGES.has(l))) fail(`${where}: language choice must use ${[...LANGUAGES]}`);
  if (!VALIDATIONS.has(lab.validation)) fail(`${where}: unknown validation ${lab.validation}`);
  if (lab.path && !fs.existsSync(path.join(root, lab.path))) fail(`${where}: lab.path ${lab.path} does not exist`);
  if (['learning', 'in-progress', 'verified', 'reflected'].includes(lab.status) && !lab.path) fail(`${where}: status ${lab.status} needs lab.path`);
  if (['verified', 'reflected'].includes(lab.status) && !(lab.evidence || []).length) fail(`${where}: status ${lab.status} needs lab.evidence (commands and results)`);
  if (lab.status === 'reflected' && !(lab.path && fs.existsSync(path.join(root, lab.path, 'LEARNINGS.md')))) fail(`${where}: reflected needs ${lab.path}/LEARNINGS.md`);
  const stageIds = new Set(upstream.stages.map(s => s.id));
  for (const [stageId, stage] of Object.entries(lab.stages || {})) {
    if (!stageIds.has(stageId)) fail(`${where}: progress recorded for unknown stage ${stageId}`);
    if (!STAGE_STATUSES.has(stage.status)) fail(`${where}/${stageId}: unknown stage status ${stage.status}`);
    if (stage.status === 'verified' && !(stage.evidence || []).length) fail(`${where}/${stageId}: verified stage needs evidence`);
  }
}

const counts = {};
for (const p of catalog.projects) counts[p.lab.status] = (counts[p.lab.status] || 0) + 1;
console.log(`catalog ${catalog.upstream.commit.slice(0, 7)}: ${catalog.projects.length} projects ${JSON.stringify(counts)}; ${modules.size} modules`);
if (errors.length) {
  console.error(errors.map(e => `error: ${e}`).join('\n'));
  process.exit(1);
}
console.log('ok');
