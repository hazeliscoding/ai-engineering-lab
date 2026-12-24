// Typed access to the curriculum data. The JSON is copied from ../curriculum by scripts/sync-content.mjs,
// so every page reads the same versioned source of truth.
import catalogJson from '../generated/catalog.json';
import prerequisitesJson from '../generated/prerequisites.json';

export type Status = 'not-started' | 'learning' | 'in-progress' | 'verified' | 'reflected' | 'blocked' | 'planned-upstream';
export type ModuleStatus = 'planned' | 'available' | 'underway' | 'verified' | 'placed-out';

export interface Stage { id: string; title: string; summary: string; concepts: string[]; difficulty: string | null; language: string | null; hours: number | null }
export interface Project {
  id: string;
  upstream: {
    availability: 'ready' | 'planned' | 'removed';
    title: string; level: number; tagline: string; summary: string; youWillBuild: string | null;
    languages: string[]; hours: number | null; skills: string[];
    prerequisiteLessons: { title: string; path: string }[]; prerequisiteNotes: string[]; prerequisiteProjects: string[];
    stageCount: number | null; stages: Stage[]; proposedMilestones?: string[];
    links: { page: string; source: string };
  };
  lab: {
    status: Status; modules: string[];
    language: { choice: string[]; decided: boolean; why: string };
    validation: 'upstream-grader' | 'local-parity-tests' | 'upstream-grader+local-parity-tests';
    objectives: string[]; path: string | null;
    stages: Record<string, { status: string; evidence?: string[] }>;
    evidence?: string[];
  };
}
export interface Module { id: string; area: string; title: string; outcome: string; requires: string[]; upstreamLessons: string[]; page: string | null; status: ModuleStatus }

export const catalog = catalogJson as unknown as { upstream: any; projects: Project[] };
export const curriculum = prerequisitesJson as unknown as { areas: { id: string; title: string; focus: string }[]; modules: Module[] };

export const REPO = 'https://github.com/hazeliscoding/ai-engineering-lab';
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Site-internal link with the GitHub Pages base path. */
export const href = (path: string) => base + path;

export const STATUS: Record<Status, { label: string; tone: string; glyph: string; meaning: string }> = {
  'not-started': { label: 'Not started', tone: 'neutral', glyph: '○', meaning: 'Available upstream; no lab work yet.' },
  learning: { label: 'Learning', tone: 'accent', glyph: '◔', meaning: 'Studying the prerequisites and the stage lessons.' },
  'in-progress': { label: 'In progress', tone: 'accent', glyph: '◑', meaning: 'Implementation underway in this repository.' },
  verified: { label: 'Verified', tone: 'success', glyph: '●', meaning: 'Every stage passes real checks, with evidence committed.' },
  reflected: { label: 'Reflected', tone: 'success', glyph: '★', meaning: 'Verified, with reviewed notes and comprehension checks.' },
  blocked: { label: 'Blocked', tone: 'danger', glyph: '■', meaning: 'Waiting on something outside the lab; the reason is recorded.' },
  'planned-upstream': { label: 'Planned upstream', tone: 'muted', glyph: '◇', meaning: 'Upstream has announced it but not released it yet.' },
};
export const MODULE_STATUS: Record<ModuleStatus, { label: string; tone: string; glyph: string }> = {
  planned: { label: 'Outline only', tone: 'muted', glyph: '◇' },
  available: { label: 'Page available', tone: 'neutral', glyph: '○' },
  underway: { label: 'Underway', tone: 'accent', glyph: '◑' },
  verified: { label: 'Verified', tone: 'success', glyph: '●' },
  'placed-out': { label: 'Placed out', tone: 'neutral', glyph: '↷' },
};
export const LEVEL_NAMES: Record<number, string> = Object.fromEntries(catalog.upstream.levels.map((l: any) => [l.level, l.name]));
export const LANGUAGE_LABEL: Record<string, string> = { csharp: 'C#', python: 'Python', typescript: 'TypeScript', rust: 'Rust', go: 'Go' };
export const VALIDATION_LABEL = {
  'upstream-grader': 'Upstream stage grader',
  'local-parity-tests': 'Local parity tests (C# port of the upstream stage tests; not an official upstream pass)',
  'upstream-grader+local-parity-tests': 'Upstream stage grader plus local parity tests',
} as const;

export const moduleById = new Map(curriculum.modules.map(m => [m.id, m]));
export const projectById = new Map(catalog.projects.map(p => [p.id, p]));
export const areaById = new Map(curriculum.areas.map(a => [a.id, a]));

/** Prerequisite depth: 1 for modules with no prerequisites, otherwise one more than the deepest prerequisite. */
const depthCache = new Map<string, number>();
export function moduleStep(id: string): number {
  if (!depthCache.has(id)) {
    const m = moduleById.get(id)!;
    depthCache.set(id, m.requires.length ? 1 + Math.max(...m.requires.map(moduleStep)) : 1);
  }
  return depthCache.get(id)!;
}

/** Projects whose first (primary) module is this one, easiest first. */
export const projectsForModule = (id: string) =>
  catalog.projects.filter(p => p.lab.modules[0] === id).sort((a, b) => a.upstream.level - b.upstream.level || a.upstream.title.localeCompare(b.upstream.title));

export const repoUrl = (path: string) => `${REPO}/tree/main/${path}`;
export const upstreamLessonUrl = (lessonPath: string) => `${catalog.upstream.repository}/tree/${catalog.upstream.commit}/${lessonPath}`;
export function lessonTitle(lessonPath: string): string {
  const [, phaseId, lessonId] = lessonPath.split('/');
  const phase = catalog.upstream.phases.find((p: any) => p.id === phaseId);
  if (!lessonId) return `${phase?.title ?? phaseId} (whole phase)`;
  return phase?.lessons.find((l: any) => l.id === lessonId)?.title ?? lessonId;
}

export function progress() {
  const ready = catalog.projects.filter(p => p.upstream.availability === 'ready');
  const count = (s: Status[]) => catalog.projects.filter(p => s.includes(p.lab.status)).length;
  const stagesTotal = ready.reduce((n, p) => n + (p.upstream.stageCount ?? 0), 0);
  const stagesVerified = ready.reduce((n, p) => n + Object.values(p.lab.stages).filter(s => s.status === 'verified').length, 0);
  return {
    ready: ready.length,
    planned: catalog.projects.filter(p => p.upstream.availability === 'planned').length,
    underway: count(['learning', 'in-progress']),
    verified: count(['verified', 'reflected']),
    stagesTotal,
    stagesVerified,
    modules: curriculum.modules.length,
    modulesWritten: curriculum.modules.filter(m => m.page).length,
  };
}
