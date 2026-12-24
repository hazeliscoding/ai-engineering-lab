// Catalog sync core: reads an upstream checkout and merges it into curriculum/catalog.json.
// Upstream-owned fields (`upstream`) are replaced on every sync; lab-owned fields (`lab`) are never overwritten.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const REPOSITORY = 'https://github.com/rohitg00/ai-engineering-from-scratch';
export const SITE = 'https://aiengineeringfromscratch.com';
export const STATUSES = ['not-started', 'learning', 'in-progress', 'verified', 'reflected', 'blocked', 'planned-upstream'];

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');
const firstHeading = file => {
  if (!fs.existsSync(file)) return null;
  const match = fs.readFileSync(file, 'utf8').match(/^#\s+(.+?)\s*$/m);
  return match ? match[1].replace(/[*_`]/g, '').trim() : null;
};
const humanize = slug => slug.replace(/^\d+-/, '').split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

/** Reads only metadata: project.json, roadmap.json, LICENSE and lesson headings. Never solution/ or heldout/. */
export function readUpstream(dir, { commit, commitDate }) {
  const projectsDir = path.join(dir, 'projects');
  const license = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8');
  const levelNames = new Map();
  const ready = [];
  for (const name of fs.readdirSync(projectsDir).sort()) {
    const file = path.join(projectsDir, name, 'project.json');
    if (name === '_template' || !fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, 'utf8');
    const p = JSON.parse(raw);
    if (p.id !== name) throw new Error(`upstream project folder ${name} declares id ${p.id}`);
    if (p.levelName) {
      const known = levelNames.get(p.level);
      if (known && known !== p.levelName) throw new Error(`level ${p.level} has two names: ${known}, ${p.levelName}`);
      levelNames.set(p.level, p.levelName);
    }
    const prerequisites = p.prerequisites || [];
    ready.push({
      id: p.id,
      availability: p.status === 'ready' ? 'ready' : p.status,
      title: p.title,
      level: p.level,
      tagline: p.tagline,
      summary: p.summary,
      youWillBuild: p.youWillBuild ?? null,
      languages: p.languages,
      hours: p.hours ?? null,
      source: p.source ?? null,
      skills: p.skills || [],
      prerequisiteLessons: prerequisites.filter(r => typeof r === 'object').map(r => ({ title: r.title, path: r.path })),
      prerequisiteNotes: prerequisites.filter(r => typeof r === 'string'),
      prerequisiteProjects: p.prerequisiteProjects || [],
      stageCount: p.stages.length,
      stages: p.stages.map(s => ({
        id: s.id, title: s.title, summary: s.summary, concepts: s.concepts || [],
        difficulty: s.difficulty ?? null, language: s.language ?? null, hours: s.hours ?? null,
        hasStarter: fs.existsSync(path.join(projectsDir, name, 'stages', s.id, 'starter')),
        hasTests: fs.existsSync(path.join(projectsDir, name, 'stages', s.id, 'tests')),
      })),
      links: { page: `${SITE}/projects/${p.id}`, source: `${REPOSITORY}/tree/${commit}/projects/${p.id}` },
      manifestSha256: sha256(raw),
    });
  }
  const planned = readJson(path.join(projectsDir, 'roadmap.json')).planned
    .filter(p => !ready.some(r => r.id === p.id))
    .map(p => ({
      id: p.id,
      availability: 'planned',
      title: p.title,
      level: p.level,
      tagline: p.tagline,
      summary: p.summary,
      youWillBuild: p.output ?? null,
      languages: p.languages,
      hours: null,
      source: p.source ?? null,
      skills: [],
      prerequisiteLessons: [],
      prerequisiteNotes: [],
      prerequisiteProjects: p.prerequisiteProjects || [],
      // Planned projects have proposed milestones, not stages: there is nothing to grade yet.
      stageCount: null,
      stages: [],
      proposedMilestones: p.milestones || [],
      track: p.track ?? null,
      links: { page: `${SITE}/projects`, source: `${REPOSITORY}/blob/${commit}/projects/ROADMAP.md` },
      manifestSha256: sha256(JSON.stringify(p)),
    }));
  const phasesDir = path.join(dir, 'phases');
  const phases = fs.readdirSync(phasesDir).filter(n => /^\d\d-/.test(n)).sort().map(id => ({
    id,
    title: firstHeading(path.join(phasesDir, id, 'README.md')) || humanize(id),
    lessons: fs.readdirSync(path.join(phasesDir, id)).filter(n => /^\d+-/.test(n) && fs.statSync(path.join(phasesDir, id, n)).isDirectory()).sort()
      .map(lesson => ({ id: lesson, title: firstHeading(path.join(phasesDir, id, lesson, 'docs', 'en.md')) || humanize(lesson) })),
  }));
  return {
    commit,
    commitDate,
    license: {
      spdx: /^MIT License/.test(license) ? 'MIT' : 'unrecognized: read LICENSE before reusing material',
      copyright: (license.match(/^Copyright .+$/m) || ['(no copyright line found)'])[0],
    },
    levels: [...levelNames].sort((a, b) => a[0] - b[0]).map(([level, name]) => ({ level, name })),
    phases,
    projects: [...ready, ...planned],
  };
}

export function defaultLab(project) {
  return {
    status: project.availability === 'planned' ? 'planned-upstream' : 'not-started',
    modules: [],
    language: { choice: ['csharp'], decided: false, why: 'Lab default. Confirm at the project Design step.' },
    validation: 'local-parity-tests',
    objectives: [],
    path: null,
    stages: {},
  };
}

/**
 * Merges a fresh upstream snapshot into an existing catalog without touching learner work.
 * Returns the new catalog and a report of what changed.
 */
export function mergeCatalog(existing, snapshot, { capturedOn }) {
  const before = new Map((existing?.projects || []).map(p => [p.id, p]));
  const report = { added: [], changed: [], released: [], removed: [], orphanedStageProgress: [], unchanged: 0 };
  const projects = snapshot.projects.map(upstream => {
    const old = before.get(upstream.id);
    before.delete(upstream.id);
    if (!old) {
      report.added.push(upstream.id);
      return { id: upstream.id, upstream, lab: defaultLab(upstream) };
    }
    const lab = structuredClone(old.lab);
    if (old.upstream.manifestSha256 === upstream.manifestSha256 && old.upstream.availability === upstream.availability) report.unchanged++;
    else report.changed.push(upstream.id);
    // A planned project that upstream releases becomes buildable; that is not learner progress, so it is safe to move.
    if (old.upstream.availability === 'planned' && upstream.availability === 'ready') {
      report.released.push(upstream.id);
      if (lab.status === 'planned-upstream') lab.status = 'not-started';
    }
    const stageIds = new Set(upstream.stages.map(s => s.id));
    for (const stageId of Object.keys(lab.stages || {})) {
      if (!stageIds.has(stageId)) report.orphanedStageProgress.push(`${upstream.id}/${stageId}`);
    }
    return { id: upstream.id, upstream, lab };
  });
  // Upstream deleted or renamed a project: keep the entry and any learner work, and say so.
  for (const old of before.values()) {
    report.removed.push(old.id);
    projects.push({ ...old, upstream: { ...old.upstream, availability: 'removed' } });
  }
  const order = { ready: 0, planned: 1, removed: 2 };
  projects.sort((a, b) => (order[a.upstream.availability] ?? 3) - (order[b.upstream.availability] ?? 3)
    || a.upstream.level - b.upstream.level || a.id.localeCompare(b.id));
  const { projects: _, ...upstreamMeta } = snapshot;
  const catalog = {
    catalogVersion: 1,
    upstream: {
      name: 'AI Engineering from Scratch',
      repository: REPOSITORY,
      site: `${SITE}/`,
      catalogPage: `${SITE}/projects`,
      capturedOn,
      ...upstreamMeta,
      liveCatalog: existing?.upstream?.liveCatalog ?? null,
    },
    projects,
  };
  return { catalog, report };
}

/** Compares the live site's catalog data with the snapshot. The file is parsed as JSON, never executed. */
export function compareLiveCatalog(scriptText, snapshot, checkedOn) {
  const data = JSON.parse(scriptText.slice(scriptText.indexOf('{'), scriptText.lastIndexOf('}') + 1));
  const ready = new Set(data.projects.map(p => p.id));
  const planned = new Set(data.planned.map(p => p.id));
  const mine = id => snapshot.projects.filter(p => p.availability === id).map(p => p.id);
  const diff = (a, b) => [...a].filter(x => !b.has(x));
  const readyRepo = new Set(mine('ready'));
  const plannedRepo = new Set(mine('planned'));
  const mismatches = [...diff(ready, readyRepo), ...diff(readyRepo, ready), ...diff(planned, plannedRepo), ...diff(plannedRepo, planned)];
  return { checkedOn, generated: data.generated ?? null, ready: ready.size, planned: planned.size, matchesRepository: mismatches.length === 0, mismatches };
}
