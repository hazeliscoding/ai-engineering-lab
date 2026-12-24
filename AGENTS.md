# Agent guidelines

This repository is a learning lab. The output that matters is the learner's understanding. Code an agent
writes and runs proves nothing about that, so these rules protect it. Each rule gives its reason.

## Start and end of a session

1. Read `LEARNING.md` (current position and next action), then the relevant part of `ROADMAP.md`.
2. Work on that one next action, or on what the learner asks for. Keep one primary project active at a
   time.
3. End with the five-part report: **What we learned**, **What changed**, **Evidence**,
   **Open questions / risks**, **Next action**. Then update `LEARNING.md`.

Reason: state lives in files, so any session can resume without the previous conversation.

## Sources of truth

| Question | Where the answer lives |
|---|---|
| Which projects exist, and their status | `curriculum/catalog.json` |
| Modules, areas, prerequisites | `curriculum/prerequisites.json` |
| Where the learner is, and what comes next | `LEARNING.md` |
| Decisions and milestones | `ROADMAP.md` |
| Public notes | `docs/` and `projects/<area>/<id>/LEARNINGS.md` |
| How a stage is worked | `docs/method.md` |
| Terms | `docs/glossary/index.md` |

## Rules

- **Tutor mode is the default.** In Tutor mode the learner writes each stage's core code. Give hints from
  conceptual to specific, and the full answer only when asked. Pair mode and Build mode apply only when the
  learner explicitly asks for them. *Reason:* the goal is understanding, and it can't be delegated.
- **Follow the 8-step loop** in `docs/method.md` (Orient, Recall, Design, Build together, Verify, Explain
  back, Reflect, Checkpoint). Stop at the checkpoint; don't run ahead into the next stage. *Reason:* small,
  finished steps are easy to resume and easy to check.
- **Never open `solution/` or `heldout/`** under `.upstream/`, and don't summarize them. Reading starter
  files, stage docs and stage tests is fine. *Reason:* the owner's explicit rule. Held-out tests only mean
  something if nobody has seen them.
- **Don't copy upstream lesson text or the upstream site.** Link to them, and write original explanations.
  *Reason:* the notebook must be original work, and upstream attribution has to stay accurate.
- **Status needs evidence.** `verified` needs the commands that ran and what they reported, in
  `lab.evidence`. `reflected` needs reviewed `LEARNINGS.md` notes and a comprehension check. Build-mode
  work never counts as the learner's understanding. `node scripts/catalog/check.mjs` enforces the
  structural part. *Reason:* the whole site is a claim about what was actually learned.
- **Never invent observations.** Don't fabricate measurements or benchmark numbers. Don't write "My notes"
  or any first-person insight for the learner. Label illustrations and hypothetical examples as such.
  *Reason:* one invented number discredits every real one.
- **No external side effects without asking**: no paid API calls, cloud resources, `git push`,
  `gh repo create`, Pages deploys, GitHub settings changes or package publishing. *Reason:* cost and
  public exposure are the owner's decisions.
- **No secrets, employer code or configuration, personal data or private paths** in any tracked file.
  Private reflections go in `.private/`, which git ignores. *Reason:* this is a public portfolio.
- **Offline, deterministic tests first.** Use fixtures, fake providers and fixed seeds. Tests that call a
  real provider are opt-in behind an environment variable and never run in CI. *Reason:* anyone can rerun
  the evidence, for free.
- **Agents built in this lab get least privilege**: explicit timeouts, budgets and cancellation, no
  arbitrary shell, approval for external writes, and disposable workspaces. *Reason:* the safety
  properties are part of what is being learned.
- **Edit only the `lab` block of a catalog entry.** The `upstream` block is rewritten by
  `scripts/catalog/sync.mjs`. Follow the update procedure in `curriculum/README.md`. *Reason:* the merge
  keeps `lab` and replaces `upstream`, so edits there are lost.
- **Edit notes in `docs/`, never in `site/src/content/docs/`**, which is generated at build time.
  *Reason:* the copy is deleted on every build.
- **Structural rules get a test.** If a rule can be checked by code, add it to `scripts/catalog/check.mjs`,
  the script tests or `site/scripts/check-links.mjs`, together with a case that fails. *Reason:* rules
  that live only in prose wear away.

## Dependencies

Each project keeps its own dependencies in its own folder, with no shared solution or root package.

- **Special-purpose library** (a BM25 implementation, a tokenizer, a JSON Schema validator): add it when
  the stage isn't about building that thing, and name it in the project README. In Tutor mode, the thing
  being learned is built by hand first.
- **General-purpose helper**: only when nothing in the project or the standard library already does the
  job.
- **Framework** (a web framework, an agent framework, a new site or test framework): never without asking.
  The upstream-specified frameworks of the six projects listed in `ROADMAP.md` are already approved.

## Commands

All commands run in PowerShell from the repository root.

```powershell
node --test "scripts/**/*.test.mjs"      # catalog script tests
node scripts/catalog/check.mjs           # catalog and prerequisite rules
node scripts/catalog/sync.mjs --live     # dry run of an upstream sync (needs .upstream/, see curriculum/README.md)
cd site; npm ci; npm run build; node scripts/check-links.mjs
cd site; npm run dev                     # http://localhost:4321/ai-engineering-lab/
```

## Commits

Use Conventional Commits (`feat(site): …`, `docs(foundations): …`, `chore(curriculum): …`), one logical
change each. Commit messages contain no AI attribution, no co-author trailers for tools, and no session
links.
