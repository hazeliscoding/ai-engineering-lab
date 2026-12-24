# AI Engineering Lab

**Learn it. Build it. Understand it.**

A public notebook of learning AI engineering from the math up. The fundamentals are implemented by hand,
then every project in the [AI Engineering from Scratch](https://aiengineeringfromscratch.com/projects)
catalog is built, tested and explained, one stage at a time. Every status here comes from a committed
check, and nothing is marked done because an agent wrote code that runs.

## Where things stand

The foundation is in place:

- the catalog, with 79 released and 25 planned upstream projects;
- a learning path of 33 modules in 9 areas;
- the notebook site;
- CI.

One foundation module is written: [Vectors, norms and similarity](docs/foundations/vectors-and-similarity.md).
No project has started yet. The current learner state and the next action live in
[LEARNING.md](LEARNING.md), and the milestones and decisions in [ROADMAP.md](ROADMAP.md).

## Run it locally (Windows PowerShell)

You need [Node.js](https://nodejs.org/) 24 (22.23.4 or later), the
[.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and Git. Python 3.12 or later is needed
only for projects that use the upstream Python grader.

```powershell
git clone https://github.com/hazeliscoding/ai-engineering-lab.git
cd ai-engineering-lab

# Curriculum checks: no network, about one second
node --test "scripts/**/*.test.mjs"
node scripts/catalog/check.mjs

# The notebook site
cd site
npm ci
npm run dev                        # http://localhost:4321/ai-engineering-lab/
npm run build                      # static site in site/dist
node scripts/check-links.mjs       # every internal link and #anchor in the built site
npm run preview                    # serves site/dist
```

Each project builds and tests on its own, from its own folder. CI finds projects through `lab.path` in
`curriculum/catalog.json`.

## How it's organized

| Path | What's there |
|---|---|
| [`curriculum/`](curriculum/README.md) | `catalog.json` (every upstream project and its lab status) and `prerequisites.json` (areas, modules, prerequisites). They are the single source of truth for progress and navigation |
| [`docs/`](docs/) | The canonical Markdown: foundations, concepts, patterns, glossary, journal, method and templates. The site copies it in at build time |
| `projects/<area>/<id>/` | One folder per project, created when the project starts: `README.md`, `LEARNINGS.md`, `src/`, `tests/`, `fixtures/`, `docs/` |
| [`site/`](site/) | The Astro and Starlight site that renders `docs/` and the catalog |
| [`scripts/`](scripts/) | Catalog sync and validation, with their tests |
| [`docs/brand/`](docs/brand/README.md) | Voice, type, colour, and the logo directions waiting for a pick |

[How this lab works](docs/method.md) describes the 8-step loop each stage goes through, the statuses, and
what counts as evidence.

## Credits

The project catalog and curriculum structure come from
[AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch) by Rohit Ghumare
(MIT). See [NOTICE.md](NOTICE.md) for what is used and how. This lab's notes and code are MIT licensed:
see [LICENSE](LICENSE).
