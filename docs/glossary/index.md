---
title: Glossary
description: One meaning per term, used the same way in code, notes, tests and agent instructions.
kind: glossary
---

Each term has one meaning here. Code, notes, tests and agent instructions use these words this way and avoid synonyms. A term is added when a page first needs it, not in advance.

## AI and math terms

### Cosine similarity

The dot product of two vectors divided by the product of their lengths: (a · b) / (‖a‖ ‖b‖). It measures direction only, from −1 (opposite) through 0 (nothing in common) to 1 (same direction), and is undefined when either vector is all zeros. See [Vectors, norms and similarity](../foundations/vectors-and-similarity.md).

### Dot product

The sum of the products of matching coordinates: a₁b₁ + a₂b₂ + … + aₙbₙ. It grows with both alignment and length.

### Euclidean distance

The straight-line distance between two vectors: ‖a − b‖. For vectors of length 1 it orders pairs exactly as cosine similarity does, in reverse.

### L2 norm

The length of a vector: the square root of its dot product with itself, written ‖a‖.

### Sparse vector

A vector stored as only its non-zero coordinates, such as a map from word to weight. Text vectors are sparse because each text uses a tiny part of the vocabulary.

### Term-count vector

A vector with one coordinate per vocabulary word, holding how often that word appears in a text.

### TF-IDF

Term frequency × inverse document frequency: a word's weight in a text grows with how often it appears there and shrinks with how many texts contain it, so rare words count for more. Covered in the lexical search module.

### Unit vector

A vector of length 1, made by dividing a vector by its L2 norm. Normalizing loses the length and keeps the direction.

### Vector

An ordered list of numbers, read as a point or an arrow in a space with one dimension per number.

## Lab terms

### Local parity test

A test in this repository that ports an upstream stage's behaviour contract to another language, usually C#. Passing it is evidence for the lab's implementation, not an official upstream pass.

### Module

A unit of the lab's learning path, defined in `curriculum/prerequisites.json`, with an outcome, prerequisites and the upstream lessons it draws on.

### Reflected

A project status: verified, and its notes and comprehension checks have been reviewed by the learner.

### Stage

One graded step of an upstream project, with its own lesson, starter files and tests.

### Upstream

The [AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch) curriculum this lab follows. The revision used is recorded in `curriculum/catalog.json`.

### Upstream grader

The upstream `scripts/project_test.py`, which runs a stage's tests against a learner workspace for Python, TypeScript, Rust and Go.

### Verified

A stage or project status meaning its promised behaviour was shown by real checks, with the commands and results recorded as evidence.
