# Learning state

The resumable state of the learner. Read it at the start of a session and update it at every checkpoint.
It records only what has been shown or said, never what an agent assumes.

**Last updated:** 2026-12-23 · **Mode:** Tutor (default) · **Active project:** none yet

## Next action

Answer the placement diagnostic below. "Skip" and "not sure" are useful answers too.

## Current position

- **Module:** Vectors, norms and similarity. The page is written; comprehension hasn't been checked.
- **Project:** none started. Recommended first: Semantic Notes Search. See the recommendation below.
- **Stage:** none.

## Known

What the owner stated in the project brief:

- Comfortable with C#/.NET, Angular, Windows, testing, CI/CD and enterprise engineering.
- Deliberately learning AI foundations: the math, algorithms, tradeoffs, production constraints and
  failure modes.

No AI topic is recorded as known yet. The diagnostic sets the baseline.

## Needs practice

Pending the diagnostic.

## Open questions

- Semantic Notes Search: a C# port with local parity tests, or Python with the official upstream grader?
  This gets decided at the project's Design step.
- Which logo direction in `docs/brand/`.
- When to publish the site. The repository has been public since 2026-12-23; Pages is not turned on yet.

## Last verified checks (2026-12-23, Windows 11, Node 24.20.0)

| Command | Result |
|---|---|
| `node --test "scripts/**/*.test.mjs"` | 5 passed, 0 failed |
| `node scripts/catalog/check.mjs` | ok: 104 projects, 33 modules |
| `node scripts/catalog/sync.mjs --live` | 104 unchanged; live site data matches the repository |
| `npm run build` in `site/` | 114 pages built |
| `node scripts/check-links.mjs` in `site/` | ok: 4,617 internal links and anchors resolve |

Positive controls: a project marked `verified` without evidence fails `check.mjs`, and a broken link or
anchor fails `check-links.mjs`.

## Placement diagnostic

Eight short questions, one to three sentences each. They place you on the path; they aren't graded.
The answers are recorded below as the baseline and kept even if a module is later skipped.

1. **Accuracy.** A classifier scores 95% accuracy on a test set in which 95% of examples are negative.
   What does that number tell you, and what would you look at instead?
2. **Data splits.** Why keep a test set apart from the validation set? What goes wrong if you tune against
   the test set?
3. **Gradients.** In your own words, what does gradient descent do with the gradient of the loss? What
   happens when the learning rate is too large?
4. **Tokens and sampling.** Why can a language model that writes a word fluently still miscount its
   letters? What does raising the sampling temperature change?
5. **Lexical retrieval.** For the query "restore a backup", TF-IDF ranks a note about "restore" above a
   note about "recover". Why? Name one way to make the second note findable.
6. **Retrieval-augmented answers.** The right passage is in the index, but the answer cites the wrong
   one. Name two places in the pipeline where that can go wrong.
7. **Evaluation.** A prompt change raises a pass rate from 41/50 to 44/50. What would you want to know
   before calling it an improvement?
8. **Agents.** An agent gets a tool `run_shell(command)`. What controls would you put around it before
   letting it run unattended?

| # | Probes | Modules it informs |
|---|---|---|
| 1 | Probability, base rates | `f-probability-statistics`, `e-metrics-ground-truth` |
| 2 | Data discipline | `f-data-discipline`, `m-supervised-learning` |
| 3 | Optimization | `f-calculus-optimization`, `m-neural-networks` |
| 4 | Language models | `lm-tokenization`, `lm-decoding-sampling` |
| 5 | Lexical search | `r-lexical-search`, `f-vectors-similarity` |
| 6 | Retrieval pipelines | `r-embedding-retrieval-rag` |
| 7 | Evaluation under uncertainty | `e-metrics-ground-truth`, `e-uncertainty-judges` |
| 8 | Agent safety | `g-agent-loop-tools`, `g-safe-execution` |

### Baseline answers

Pending.

## Recommendation (before the diagnostic)

- **First module: Vectors, norms and similarity, then Lexical search: TF-IDF and BM25.** Vectors has no
  prerequisites and its page is ready. Lexical search depends only on it.
- **First project: Semantic Notes Search** (`semantic-notes-search`, level 1, 4 stages, upstream
  Python). It is a starter project whose primary module (lexical search) depends only on vectors. It needs
  no model, no API key and no network, and its stages map one to one onto the two modules.
- **Language: decided at Design.**
  - C# keeps attention on the algorithm, but passes only local parity tests.
  - Python earns an official pass from the upstream grader and practice in the ecosystem most AI tools
    use.

The diagnostic may change this:

- A confident answer to question 5 means the Lexical search page can be skimmed.
- Confident answers to 1, 2 and 7 make Prompt Regression Tester a reasonable first project instead.
- Gaps in 1–3 add the probability and optimization modules before evaluation work, without delaying the
  first project.

## Session log

| Date | Mode | What happened | Evidence |
|---|---|---|---|
| 2026-12-23 | Setup | Repository, catalog, learning path, site and CI set up. No learning work yet. | The checks above |
