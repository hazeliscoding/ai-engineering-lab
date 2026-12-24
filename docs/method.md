---
title: How this lab works
description: The teaching loop, the statuses, what counts as evidence and how the upstream curriculum is used.
kind: method
---

> **TL;DR.** Each project stage goes through the same loop, from a mental model to committed evidence. A status changes only when a real check backs it, and understanding is recorded separately from working code.

## The loop for every stage

1. **Orient.** A two-to-four sentence mental model, why it matters and what this stage will produce.
2. **Recall.** One to three short questions on the prerequisites. They can be skipped.
3. **Design.** Inputs, outputs, invariants, tradeoffs and likely failure modes, with a diagram when it helps.
4. **Build together.** A narrow task with its tests. The learner writes the core logic; hints go from conceptual to specific, and full answers only on request.
5. **Verify.** The stage's checks run for real, with earlier stages and edge cases included. Failures are read and shown as they are.
6. **Explain back.** The learner explains the idea or predicts an edge case. Misconceptions get a concrete correction.
7. **Reflect.** Notes are drafted from the implementation and the test output. Observations are attributed to the learner only after they supply them.
8. **Checkpoint.** The catalog status, `LEARNING.md` and the next action are updated, and the session stops at a natural break.

The default is **Tutor mode**. **Pair mode** builds in small increments with explanation; **Build mode** implements an agreed scope directly and does not certify understanding.

## Statuses

| Status | Meaning |
|---|---|
| Not started | Released upstream; no lab work yet. |
| Learning | Studying the prerequisites and the stage lessons. |
| In progress | Implementation underway in this repository. |
| Verified | Every stage passes real checks, with the commands and results recorded. |
| Reflected | Verified, plus reviewed notes and comprehension checks. |
| Blocked | Waiting on something outside the lab; the reason is recorded. |
| Planned upstream | Announced upstream but not released, so there is nothing to build or grade yet. |

`scripts/catalog/check.mjs` enforces the rules behind these words: a verified project must list its evidence, a reflected one must have its notes file, and a planned project cannot be marked as started.

## What counts as evidence

The exact command, the revision it ran against and its result, such as a test summary line. Expected behaviour and observed behaviour are kept apart. No benchmark or score is reported unless it was measured here, with its data, versions and method.

## How the upstream curriculum is used

The project list, levels, stages and prerequisites come from [AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch) (MIT). The lab records the upstream revision, links to the original lessons and does not republish them. Reference solutions are not opened before a stage has been attempted.

Upstream grades Python, TypeScript, Rust and Go. When the lab implements a project in C#, its stage tests are ported as **local parity tests**: evidence for the lab's code, not an official upstream pass.

## Public and private

Everything published here is factual and checkable. Private reflections stay in an untracked folder and are never published.
