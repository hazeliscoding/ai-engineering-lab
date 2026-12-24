@AGENTS.md

## Claude Code

- Screenshots and browser scratch files go in `.playwright-mcp/`, which git ignores.
- The local preview runs with `cd site; npm run build; npx astro preview --port 4321`. A navigation that changes only the `#hash` does not reload the page, so add a query string to see a rebuild.
