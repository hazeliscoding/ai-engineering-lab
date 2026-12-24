# Roadmap

The goal is to understand AI engineering well enough to implement and explain it, then build every
project in the upstream catalog over time. The path follows prerequisites, not the catalog's order. Each
milestone's "Done when" line says what has to be true, with evidence, before it is ticked.

## What the design protects

1. **Honest, traceable progress.** Every status points to a committed check, and `check.mjs` refuses a
   claim without evidence. If it comes to a choice, a slower path that keeps this wins.
2. **Resumable for years.** Any session, human or agent, can pick up from `LEARNING.md` and the catalog
   alone. State lives in files, not in conversations.
3. **Offline, deterministic checks.** Tests use fixtures and fake providers. A paid API or a network call is
   never needed to see a green build.

## Decisions

Newest first. A decision that changes is marked superseded, not deleted.

### 2026-12-24: The site is public; deploys stay manual

GitHub Pages is on (source: GitHub Actions), and the site is live at
<https://hazeliscoding.github.io/ai-engineering-lab/>. `pages.yml` still runs only when started by hand.
**Why:** the owner approved publishing, not automatic deploys, and a manual run keeps every public
update deliberate. **Gave up:** a site that updates itself. It can fall behind `main` until the next run.

### 2026-12-23: Brand mark is the owner's pick

Four logo directions are drafted in [`docs/brand/`](docs/brand/README.md), and the favicon stays a plain
accent tile until one is chosen. **Why:** a placeholder committed on day one tends to stay. **Gave up:**
a finished-looking header for now.

### 2026-12-23: Diagrams are accessible inline SVG; Mermaid waits

**Why:** rendering Mermaid on a static Starlight site needs either a headless browser at build time or a
large client-side script, and the first pages need one diagram. Inline SVG with a `<title>` and `<desc>`
is accessible and adds no dependencies. **Gave up:** quick text-defined diagrams. Revisit when a page needs
a flowchart or a sequence diagram.

### 2026-12-23: GitHub Pages deploys by hand only, until publishing is approved

*Superseded by "2026-12-24: The site is public; deploys stay manual".*

`.github/workflows/pages.yml` runs only through `workflow_dispatch`, and nothing has been pushed.
**Why:** publishing is the owner's call. **Gave up:** a live site on every push.

### 2026-12-23: In-repo link checker instead of a Starlight plugin

`site/scripts/check-links.mjs` crawls the built HTML: every internal `href` and `src`, every `#anchor`, and
the `/ai-engineering-lab` base path. **Why:** it also covers the custom catalog and project pages, which a
content-collection validator doesn't see. **Gave up:** external link checks, which are flaky in CI, and a
maintained plugin.

### 2026-12-23: Markdown runs on `unified()` with a small in-repo link rewriter

Astro 7 made Sätteri its default Markdown processor. `astro-rehype-relative-markdown-links` is documented
only up to Astro 5. The site keeps the documented `unified()` processor, and a short rehype plugin in
`astro.config.mjs` turns relative `.md` links into site URLs. **Why:** the docs stay readable on GitHub and
on the site, and no dependency's compatibility is guessed at. **Gave up:** Sätteri's speed.

### 2026-12-23: Canonical Markdown lives in `docs/`, copied into the site at build time

**Why:** Starlight requires its own content folder. Keeping the notes in `docs/` keeps them next to the
code, readable on GitHub, and independent of the site framework. **Gave up:** editing in Starlight's
folder. `site/src/content/docs/` is generated and ignored by git.

### 2026-12-23: Astro 7.5.3 and Starlight 0.43.4, static, exact versions

**Why:** docs-first, with search, sidebar, table of contents and dark mode built in, and plain static HTML
for GitHub Pages. **Gave up:** a fully custom design system, and a clean `npm audit`. It reports 7 findings (5 moderate,
2 high) in the build-time chain astro → svgo → css-select → css-what and domutils. They parse the
site's own SVG and HTML at build time and don't ship to the browser. `npm audit fix --force` would
downgrade to Astro 5.15.9 and Starlight 0.37.7, so it isn't used. Recheck on each Astro update.

### 2026-12-23: C# on .NET 10 LTS by default, with local parity tests

`global.json` pins SDK 10.0.100 with `rollForward: latestFeature`, which resolves to 10.0.302 on this
machine. Six projects whose point is a specific framework or language keep their upstream stack and use
the upstream grader: `doc-qa-with-citations` (LangChain), `support-agent-with-google-adk`,
`cloud-agent-with-aws-strands`, `typed-workflow-agent-with-mastra`, `rust-agent-shell` and `browser-agent`.
**Why:** a familiar language keeps attention on the AI ideas, and .NET 10 is supported until November
2028. **Gave up:** official upstream passes for the C# projects. The grader runs Python, TypeScript, Rust
and Go only, so C# ports get local parity tests, labelled as such. Each project confirms its language at
its Design step, and the C# test framework is chosen with the first C# project.

### 2026-12-23: Upstream tutor skills are inspected, not installed

The upstream `skills/build-project` skill was read. Its rules match this lab's: one stage at a time, hints
rather than solutions, and never open `solution/` or `heldout/`. It wasn't installed. **Why:** this lab
keeps its state in `LEARNING.md` and the catalog, not in the skill's `PROJECTS-LEARNING.md`, and installing
it adds nothing that `docs/method.md` doesn't already cover. **Gave up:** the skill's prompts. Revisit if a
stage would benefit from its grading flow.

### 2026-12-23: The upstream catalog is the project list, pinned to a commit

`curriculum/catalog.json` is generated from upstream commit `354f8e7`. The sync merges new upstream data
without touching the lab's own fields, and reports every change it makes. **Why:** one source of truth for
coverage, and learner work that survives upstream changes. **Gave up:** following upstream automatically.
Every sync is a reviewed commit.

### 2026-12-23: MIT for code and notes, copyright "hazeliscoding"

**Why:** it matches upstream's license, so attribution stays simple, and no personal name goes into a
public file. **Gave up:** Apache-2.0's explicit patent grant.

### 2026-12-23: Private reflections stay out of git

Private notes go in `.private/`, which git ignores. Public notes contain only what the learner chooses to
publish. **Why:** this is a public portfolio. **Gave up:** a backup of private notes through git. That is
the owner's responsibility.

## Milestones

### M0: Foundation (2026-12-23)

- [x] Upstream sources, revision, license and full inventory recorded (79 released, 25 planned, 326 stages)
- [x] Catalog sync that keeps learner work, plus validation that enforces evidence, with tests and a positive control
- [x] Learning path: 9 areas, 33 modules, prerequisites, upstream lessons mapped, no cycles
- [x] Notebook site: home, learning path, catalog with filters, 104 project pages, concept library, glossary, journal, method
- [x] Representative foundation module and an honest not-started project page
- [x] Templates, `AGENTS.md`, `CLAUDE.md`, `README.md`, `LEARNING.md`, `CONTRIBUTING.md`, license and notices
- [x] CI workflow: script tests, catalog rules, site build, link check, secret scan, per-project test discovery
- [x] Pages deploy workflow, prepared and not run
- [ ] Placement diagnostic answered and the baseline recorded in `LEARNING.md`
- [x] Repository published on GitHub (2026-12-23); CI passed on its first run
- [x] Site published on GitHub Pages (2026-12-24)

**Done when:** CI passes on GitHub and the diagnostic baseline is committed.

### M1: First module and first project

- [ ] Vectors, norms and similarity: the exercise is done and the quick-recall questions are explained back
- [ ] Lexical search (TF-IDF and BM25) module page written
- [ ] Semantic Notes Search: language confirmed at Design, all 4 stages verified, notes reflected

**Done when:** `semantic-notes-search` is `reflected` in the catalog, with evidence for each stage.

### M2: LLM application basics

- [ ] Tokenization and the LLM APIs and budgets module pages
- [ ] Token Counter and Cost Meter (`token-counter-and-cost-meter`)
- [ ] Structured outputs module page, then JSON Schema Output Guard (`json-schema-output-guard`)

**Done when:** both projects are verified and their notes are reflected.

### M3: Evaluation and a first agent

- [ ] Probability and statistics, data discipline, and the ground truth and metrics module pages
- [ ] Prompt Regression Tester (`prompt-regression-tester`)
- [ ] The agent loop and safe execution module pages, then Tiny Coding Agent (`tiny-coding-agent`)

**Done when:** both projects are verified, and the agent's tool limits are covered by tests.

### M4: Retrieval and reliability

Projects: `doc-qa-with-citations`, `retrieval-evaluation-lab`, `llm-gateway-with-fallbacks`.

**Done when:** all three are verified, and the retrieval metrics come from committed fixtures.

### M5: Agents at scale

Projects: `tool-call-firewall`, `memory-server`, `mcp-at-scale`, `multi-agent-code-review-panel`.

**Done when:** all four are verified.

The remaining projects follow the learning path in
[`curriculum/prerequisites.json`](curriculum/prerequisites.json): each becomes available once its primary
module's prerequisites are done.

## Later

- Mermaid rendering, when a page needs a diagram that SVG makes awkward
- An axe-core accessibility check in CI. Today's evidence is a computed contrast scan and a manual keyboard pass
- CI test steps for Python, TypeScript, Rust and Go, each added with the first project in that language
- Install Go when the first project validated in Go starts. It isn't installed on this machine yet
- Graduate a project to its own repository once it has real users and ongoing maintenance

## Not planned

- Reading upstream reference solutions or held-out tests, or republishing upstream lesson text
- Paid API calls or cloud resources by default. Integration tests that use a real provider are opt-in and need the owner's approval
- GitHub Project boards, issues as a backlog, or separate spec documents. Open work lives here
- Streaks, points or any progress figure that isn't backed by a check
