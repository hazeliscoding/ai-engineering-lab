# Contributing

This is one person's learning lab, so most of the work here has to be done by its owner. Some help is
still welcome.

## Welcome

- **Corrections:** a wrong formula, a misleading explanation, a broken link, an accessibility problem, or
  an attribution that is inaccurate. Open an issue, or a pull request for a small fix.
- **Catalog drift:** an upstream project that is missing or out of date in `curriculum/catalog.json`.
  Say which upstream commit you looked at.

## Not accepted

- Solutions or hints for a project the owner hasn't finished. The point of the lab is to work them out.
- Upstream reference solutions, held-out tests or lesson text.
- New frameworks or large dependencies, unless discussed in an issue first.

## Before you open a pull request

```powershell
node --test "scripts/**/*.test.mjs"
node scripts/catalog/check.mjs
cd site; npm ci; npm run build; node scripts/check-links.mjs
```

All four must pass, and CI runs the same checks. Use [Conventional Commits](https://www.conventionalcommits.org/)
for commit messages, for example `docs(foundations): fix the cosine range for embeddings`. Write in the
notebook's voice: plain, precise, and only what you can source or show.

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
