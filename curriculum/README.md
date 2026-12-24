# Curriculum data

Two files drive progress and navigation everywhere: the site, the CI project matrix and `LEARNING.md`.
Nothing else keeps a list of projects, so nothing else can drift out of sync.

| File | Holds | Who edits it |
|---|---|---|
| `catalog.json` | Every upstream project (released and planned), each with an `upstream` block and a `lab` block | `upstream`: only the sync script. `lab`: the learner and agents |
| `prerequisites.json` | The 9 learning areas and 33 modules, their prerequisites and the upstream lessons they draw on | By hand |

## A catalog entry

```json
{
  "upstream": { "id": "semantic-notes-search", "level": 1, "stageCount": 4, "languages": ["Python"], "...": "..." },
  "lab": {
    "status": "not-started",
    "modules": ["r-lexical-search", "f-vectors-similarity", "e-metrics-ground-truth"],
    "language": { "choice": ["csharp"], "decided": false, "why": "..." },
    "validation": "local-parity-tests",
    "objectives": [],
    "path": null,
    "stages": {}
  }
}
```

- **`upstream`** is a copy of the upstream metadata at the captured commit. The sync script replaces it on
  every run, so edits made there by hand are lost.
- **`lab.status`** is one of `not-started`, `learning`, `in-progress`, `verified`, `reflected`, `blocked` or
  `planned-upstream`. [How this lab works](../docs/method.md) explains when each one applies.
- **`lab.modules`** lists the learning modules from `prerequisites.json`. The first one is the primary
  module, which sets the project's category and its place on the learning path.
- **`lab.language.choice`** lists one or more of `csharp`, `python`, `typescript`, `rust` and `go`.
  `decided` stays `false` until the project's Design step confirms it.
- **`lab.validation`** is `upstream-grader`, `local-parity-tests` or `upstream-grader+local-parity-tests`.
  A local parity test is a C# port of an upstream stage test. It is never reported as an upstream pass.
- **`lab.stages`** maps an upstream stage id to `{ "status": "...", "evidence": ["..."] }`.
- **`lab.evidence`** (added once checks run) lists the commands that ran and what they reported, with the date. For example:
  `"dotnet test projects/retrieval/semantic-notes-search: 18 passed, 0 failed (2027-01-04)"`.

`node scripts/catalog/check.mjs` enforces the rules that keep a status honest:

- `learning` and every later status need a `lab.path` that exists.
- `verified` and `reflected` need evidence.
- `reflected` needs a `LEARNINGS.md`.
- A verified stage needs its own evidence.
- Every module id and upstream lesson path must resolve.
- The prerequisite graph must have no cycles.

## Updating from upstream

The upstream checkout lives in `.upstream/`, which git ignores. It contains reference solutions and
held-out tests, and nobody in this lab opens those. The sync reads only `project.json`, `roadmap.json`,
`LICENSE` and lesson headings.

First time only:

```powershell
git clone --filter=blob:none https://github.com/rohitg00/ai-engineering-from-scratch.git .upstream/ai-engineering-from-scratch
```

Every update:

```powershell
git -C .upstream/ai-engineering-from-scratch pull --ff-only
node scripts/catalog/sync.mjs --live            # dry run: prints added, changed, released and removed projects
node scripts/catalog/sync.mjs --live --write    # writes curriculum/catalog.json
node scripts/catalog/check.mjs                  # fails if a new project still needs lab.modules
```

`--live` also fetches the catalog data that the upstream site publishes and compares it with the
repository. It parses that file as JSON and never runs it.

The merge never touches a `lab` block:

- A new project gets a default `lab` entry.
- When a planned project is released, it moves from `planned-upstream` to `not-started`.
- A project that disappears upstream is kept and marked `removed`, so its notes and evidence survive.
- If an upstream stage your progress points at disappears, the sync reports it and keeps the progress.

After writing, map every new project to its modules, run the check, and commit the catalog change on its
own, for example `chore(curriculum): sync upstream catalog to <short sha>`.
