# Brand

**AI Engineering Lab**: *Learn it. Build it. Understand it.*

An engineer's field notebook. It should read like careful notes kept for yourself and checked against the
code, not like a course landing page.

## Voice

- Plain and precise. Explain a term the first time it appears.
- State what was observed and how. Leave anything not yet measured pending.
- No hype, no streaks, no exclamation marks, and nothing first-person that the learner didn't write.

## Type

The system UI stack (`-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui`) for
text, and the system monospace stack for code. No web fonts: nothing to load, and every platform gets its
native reading face. Body text is 17px with a 1.7 line height and a 42rem measure, about 70 characters
per line.

## Colour

One accent, warm neutrals, and hairlines instead of shadows. The tokens live in
[`site/src/styles/theme.css`](../../site/src/styles/theme.css).

| Role | Light | Dark |
|---|---|---|
| Canvas | `#fbfaf7` | `#111214` |
| Surface | `#ffffff` | `#17181b` |
| Text | `#141517` | `#f5f5f7` |
| Secondary text | `#5b5d63` | `#a6a8ae` |
| Accent | `#2456c4` | `#7aa8ff` |
| Focus ring | `#1d4fbf` | `#9cc0ff` |

A computed scan of every page found no text below WCAG AA contrast in either theme (2026-12-23). The site
also follows `prefers-contrast: more`, forced colours and `prefers-reduced-motion`.

## Logo: pending the owner's pick

Until a direction is chosen, the favicon is a plain accent tile and the site shows the name as text. Here
are four drafts, each shown at 128, 32 and 16 px. A draft is a starting point to refine, not a finished
mark.

| | Direction | Idea | Notes from rendering it |
|---|---|---|---|
| <img src="logo-directions/1-angle.svg" width="64" alt=""> | **1. The angle** | Two vectors from one origin and the angle between them: cosine similarity, the lab's first module | Still clear at 16 px. Reads as "angle" first and "AI" only once explained |
| <img src="logo-directions/2-steps.svg" width="64" alt=""> | **2. Three steps** | Learn, build, understand, rising | Simple and scalable, but at small sizes it resembles a signal-strength or bar-chart icon |
| <img src="logo-directions/3-monogram.svg" width="64" alt=""> | **3. Monogram** | An A whose right leg runs on into an L, with the crossbar in the accent | The most ownable shape. Needs optical tuning: the crossbar sits low |
| <img src="logo-directions/4-verified-node.svg" width="64" alt=""> | **4. Verified path** | Two open nodes lead to a checked one: progress backed by evidence | Says the most about the method. Loses detail below 24 px |

Once a direction is picked: refine it, export `favicon.svg` and a 512 px PNG, add the mark next to the
site title, and record the choice in `ROADMAP.md`.
