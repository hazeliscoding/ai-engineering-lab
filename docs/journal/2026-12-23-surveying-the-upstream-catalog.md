---
title: Surveying the upstream catalog
description: What the upstream repository actually contains, and the decisions it led to before any project starts.
kind: journal
date: 2026-12-23
---

> **TL;DR.** Upstream revision `354f8e7` has 79 released projects with 326 graded stages and 25 planned ones. Its grader runs Python, TypeScript, Rust and Go but not .NET, so C# work in this lab needs ported tests and has to say so.

## What was inspected

The [upstream repository](https://github.com/rohitg00/ai-engineering-from-scratch) at commit `354f8e746e7b220ee93696c3739e50f1f9cadced` (2026-12-23), and the live [project catalog](https://aiengineeringfromscratch.com/projects). Only metadata was read: each project's `project.json`, the planned list in `projects/roadmap.json`, lesson headings, the license, the grader script and the `build-project` tutor skill. Reference solutions and held-out tests were not opened.

## What it showed

- **79 released projects, 25 planned.** The live site's catalog data, generated the same day, lists the same ids with the same titles, levels and stage counts. `curriculum/catalog.json` records both.
- **326 stages** across the released projects. Most have four; Mini Decompiler has eight and Research Report Agent seven.
- **Five levels:** Starter, Builder, Engineer, Systems and Frontier.
- **The projects are engineering builds.** At level 1 none needs a model to pass its tests. The math and model internals (gradients, backpropagation, attention) live in the 20 course phases instead, so the lab's learning path pairs phase lessons with projects.
- **The grader** (`scripts/project_test.py`) runs Python's standard `unittest`, `node --test` for TypeScript, `rustc --test` and `go test`. It has no .NET runner.
- **Prerequisites** come in three forms: links to upstream lessons, free-text notes and other projects.
- **License:** MIT, copyright Rohit Ghumare.

## Decisions it led to

- C# is the lab's default language, with each stage's tests ported as local parity tests and labelled that way. Six projects keep their upstream language because a framework or the language itself is the subject.
- Planned projects are tracked, but cannot be started until upstream releases them.
- The catalog sync is a dry run by default and never overwrites lab-owned fields.

## Measurements not taken

Nothing has been built or graded yet, so this entry reports no test results.
