import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeCatalog, compareLiveCatalog } from './lib.mjs';

const project = (id, extra = {}) => ({
  id, availability: 'ready', title: id, level: 1, languages: ['Python'], manifestSha256: 'a',
  stages: [{ id: '01-first' }, { id: '02-second' }], ...extra,
});
const snapshot = projects => ({ commit: 'c0ffee', commitDate: '2026-12-23T00:00:00Z', levels: [], phases: [], projects });
const opts = { capturedOn: '2026-12-23' };

test('new projects get a default lab entry', () => {
  const { catalog, report } = mergeCatalog(null, snapshot([project('a'), project('b', { availability: 'planned', stages: [] })]), opts);
  assert.deepEqual(report.added, ['a', 'b']);
  assert.equal(catalog.projects.find(p => p.id === 'a').lab.status, 'not-started');
  assert.equal(catalog.projects.find(p => p.id === 'b').lab.status, 'planned-upstream');
  // check.mjs requires an array; a string here would make every newly synced project fail validation.
  assert.deepEqual(catalog.projects.find(p => p.id === 'a').lab.language.choice, ['csharp']);
});

test('learner work survives an upstream change', () => {
  const { catalog: first } = mergeCatalog(null, snapshot([project('a')]), opts);
  const lab = first.projects[0].lab;
  lab.status = 'in-progress';
  lab.modules = ['r-lexical-search'];
  lab.stages = { '01-first': { status: 'verified' } };
  const { catalog, report } = mergeCatalog(first, snapshot([project('a', { title: 'renamed', manifestSha256: 'b' })]), opts);
  assert.deepEqual(report.changed, ['a']);
  assert.equal(catalog.projects[0].upstream.title, 'renamed');
  assert.deepEqual(catalog.projects[0].lab, lab);
});

test('a released planned project becomes not-started, but other statuses stay', () => {
  const planned = project('a', { availability: 'planned', stages: [] });
  const { catalog: first } = mergeCatalog(null, snapshot([planned, { ...planned, id: 'b' }]), opts);
  first.projects[1].lab.status = 'blocked';
  const { catalog, report } = mergeCatalog(first, snapshot([project('a'), project('b')]), opts);
  assert.deepEqual(report.released, ['a', 'b']);
  assert.equal(catalog.projects.find(p => p.id === 'a').lab.status, 'not-started');
  assert.equal(catalog.projects.find(p => p.id === 'b').lab.status, 'blocked');
});

test('a project removed upstream is kept and marked, and orphaned stage progress is reported', () => {
  const { catalog: first } = mergeCatalog(null, snapshot([project('a'), project('gone')]), opts);
  first.projects[0].lab.stages = { '02-second': { status: 'verified' } };
  const { catalog, report } = mergeCatalog(first, snapshot([project('a', { stages: [{ id: '01-first' }], manifestSha256: 'b' })]), opts);
  assert.deepEqual(report.removed, ['gone']);
  assert.equal(catalog.projects.find(p => p.id === 'gone').upstream.availability, 'removed');
  assert.deepEqual(report.orphanedStageProgress, ['a/02-second']);
});

test('live catalog data is parsed as JSON, never executed', () => {
  const snap = snapshot([project('a'), project('b', { availability: 'planned' })]);
  const live = compareLiveCatalog('window.X = {"generated":"2026-12-23","projects":[{"id":"a"}],"planned":[{"id":"b"}]};', snap, '2026-12-23');
  assert.equal(live.matchesRepository, true);
  assert.throws(() => compareLiveCatalog('window.X = { "projects": globalThis.boom() };', snap, '2026-12-23'), SyntaxError);
});
