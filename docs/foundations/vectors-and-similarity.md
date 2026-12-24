---
title: Vectors, norms and similarity
description: How a list of numbers becomes a direction and a length, and what dot products, norms and cosine similarity each measure.
kind: foundation
module: f-vectors-similarity
sidebar:
  order: 1
---

> **TL;DR.** A vector is a list of numbers that you can read as an arrow with a direction and a length. The dot product mixes both, the norm is the length, and cosine similarity keeps only the direction. Search ranking, embeddings and attention all compare vectors, so which comparison a system uses decides what it rewards.

**Module status:** page written; comprehension not checked yet. Part of the [learning path](/path/#f-vectors-similarity), step 1.

## Why it matters

Retrieval ranks documents by how close they are to a query. Lexical search ([TF-IDF](../glossary/index.md#tf-idf)), embedding search and the attention inside a transformer all reduce to comparing vectors. The comparison is a design decision with visible consequences: with the wrong one, long documents win because they are long, or two very different documents come out equally relevant.

This module gives you three operations to compute by hand and one question to ask of any ranking: is it measuring direction, length, or both?

## The mental model

Picture each vector as an arrow from the origin.

- Its **length** is the [L2 norm](../glossary/index.md#l2-norm).
- The **angle** between two arrows says how aligned they are: 0° for the same direction, 90° for nothing in common.
- The **dot product** is alignment scaled by both lengths: a · b = ‖a‖ ‖b‖ cos θ.
- **Cosine similarity** divides the lengths back out, leaving only cos θ.

<figure class="illustration">
<svg viewBox="0 0 340 216" role="img" aria-labelledby="vec-title vec-desc">
  <title id="vec-title">Illustration: three term-count vectors in two dimensions</title>
  <desc id="vec-desc">Horizontal axis counts the word backup, vertical axis counts the word restore. The query q points along the horizontal axis to (1, 0). Document A points to (2, 1). Document C points to (4, 2), along the same line as A but twice as long. The angle between q and A is marked.</desc>
  <g fill="none" stroke="currentColor" stroke-width="1" opacity="0.45">
    <line x1="60" y1="170" x2="322" y2="170" />
    <line x1="60" y1="170" x2="60" y2="22" />
  </g>
  <g fill="currentColor" font-size="11" font-family="system-ui, sans-serif">
    <text x="116" y="187" text-anchor="middle">1</text>
    <text x="172" y="187" text-anchor="middle">2</text>
    <text x="284" y="187" text-anchor="middle">4</text>
    <text x="50" y="118" text-anchor="end">1</text>
    <text x="50" y="62" text-anchor="end">2</text>
    <text x="322" y="208" text-anchor="end">backup count</text>
    <text transform="translate(22 96) rotate(-90)" text-anchor="middle">restore count</text>
  </g>
  <g stroke-width="2.5" stroke-linecap="round">
    <line x1="60" y1="170" x2="284" y2="58" stroke="currentColor" opacity="0.35" stroke-dasharray="5 5" />
    <line x1="60" y1="170" x2="172" y2="114" stroke="var(--sl-color-accent)" />
    <line x1="60" y1="170" x2="116" y2="170" stroke="currentColor" />
  </g>
  <path d="M 96 170 A 36 36 0 0 0 92.2 153.9" fill="none" stroke="currentColor" stroke-width="1" />
  <g font-size="13" font-family="system-ui, sans-serif" font-weight="600" fill="currentColor">
    <text x="120" y="162">q</text>
    <text x="176" y="108" fill="var(--sl-color-accent)">A</text>
    <text x="290" y="54">C</text>
    <text x="100" y="161" font-weight="400" font-size="11">θ</text>
  </g>
</svg>
<figcaption>Illustration. A and C point the same way, so their cosine with q is identical; C is twice as long, so its dot product with q is twice as large.</figcaption>
</figure>

**Where the picture stops helping.** Real vectors have hundreds or thousands of dimensions, which nobody can picture. "Direction" still means the same thing there: the proportions between coordinates. Also note the range: word-count vectors have no negative coordinates, so their cosine is between 0 and 1, while learned embeddings can have negative coordinates and a cosine anywhere from −1 to 1.

## A worked example

Take a three-word vocabulary, `[backup, restore, release]`, and turn each text into a vector of word counts. The texts are made up for this example.

| Name | Text | backup | restore | release | Vector |
|---|---|---:|---:|---:|---|
| q | `backup` | 1 | 0 | 0 | (1, 0, 0) |
| A | `backup restore backup` | 2 | 1 | 0 | (2, 1, 0) |
| B | `restore` | 0 | 1 | 0 | (0, 1, 0) |
| C | A written out twice | 4 | 2 | 0 | (4, 2, 0) |

Now compare the query with each document three ways.

| Pair | Dot product | ‖q‖ × ‖doc‖ | Cosine | Euclidean distance |
|---|---:|---:|---:|---:|
| q, A | 2 | 1 × √5 ≈ 2.236 | 0.894 | √2 ≈ 1.414 |
| q, B | 0 | 1 × 1 = 1 | 0 | √2 ≈ 1.414 |
| q, C | 4 | 1 × √20 ≈ 4.472 | 0.894 | √13 ≈ 3.606 |

Each comparison tells a different story:

- **Dot product** prefers C over A only because C is longer. Repetition alone doubles the score.
- **Euclidean distance** cannot tell A from B, even though A mentions `backup` and B does not, and it ranks C below B because C is long.
- **Cosine** gives A and C the same score, since they have the same proportions, and gives B zero, since it shares no word with the query.

None of these is wrong in general. Cosine is the usual choice when length is noise (a document's size), and the dot product is useful when magnitude carries meaning (attention, below).

### Normalizing makes the three agree

Divide every vector by its norm to get a [unit vector](../glossary/index.md#unit-vector). For unit vectors the dot product *is* the cosine, and the squared distance becomes a function of the cosine alone:

```text
‖â − b̂‖² = ‖â‖² + ‖b̂‖² − 2 â·b̂ = 2 − 2 cos θ
```

Check it on q and A. The unit vector for A is (2/√5, 1/√5, 0) ≈ (0.894, 0.447, 0), so

```text
‖q − â‖² = (1 − 0.894)² + 0.447² ≈ 0.011 + 0.200 = 0.211
2 − 2 × 0.894                                     = 0.211
```

So once vectors are normalized, ranking by smallest distance gives exactly the same order as ranking by largest cosine. Many vector indexes rely on this.

## Under the hood

For vectors a and b with n coordinates:

```text
dot product      a · b   = a₁b₁ + a₂b₂ + … + aₙbₙ
L2 norm          ‖a‖     = √(a · a)
cosine           cos θ   = (a · b) / (‖a‖ ‖b‖)       undefined if either norm is 0
distance         ‖a − b‖ = √(‖a‖² + ‖b‖² − 2 a · b)
```

A dot product over dense arrays is a single loop. This one is an illustration, not part of any project:

```csharp
// Illustration: dot product of two dense vectors of the same length.
static double Dot(ReadOnlySpan<double> a, ReadOnlySpan<double> b)
{
    if (a.Length != b.Length) throw new ArgumentException("Vectors must have the same length.");
    double sum = 0;
    for (int i = 0; i < a.Length; i++) sum += a[i] * b[i];
    return sum;
}
```

The edge cases are where implementations differ:

- **The zero vector.** A document with no indexed words, for example one that is empty after normalization, has norm 0, and its cosine is 0 / 0. Decide what that means (score 0, or leave the document out), write it down, and test it. If you let `NaN` through, sorting breaks quietly: `NaN` compares false with everything, so a comparator written with `<` and `>` orders it inconsistently.
- **Floating point.** The cosine of a vector with itself can come out as 0.9999999999999998. Clamp to [−1, 1] before taking an arc cosine, and never rely on two floating-point scores being exactly equal. Use a deterministic tie rule instead, such as sorting equal scores by document id.
- **Sparse vectors.** A vocabulary can have a hundred thousand words while one note uses fifty. Store only the non-zero coordinates (a map from term to weight) and compute the dot product by walking the smaller map. The cost then depends on the words the two texts actually contain.

Mature libraries do the same arithmetic, vectorized. In .NET, `TensorPrimitives` in the [System.Numerics.Tensors](https://www.nuget.org/packages/System.Numerics.Tensors) package provides dot product and cosine similarity over spans; in Python, NumPy's `numpy.dot` and `numpy.linalg.norm`. Their zero-vector behaviour is theirs to define, so check it before you rely on it.

### Try it

Write `Norm` and `Cosine` next to the `Dot` above, decide what `Cosine` does for a zero vector, and write four tests before you look anything up:

1. A vector with itself gives 1 (within a small tolerance).
2. (1, 0, 0) and (0, 1, 0) give 0.
3. (1, 1, 0) and (2, 1, 0) give a value you computed by hand.
4. A zero vector gives whatever you documented.

<details>
<summary>Answer for test 3</summary>

The dot product is 1×2 + 1×1 + 0×0 = 3. The norms are √2 and √5, so the cosine is 3 / √10 ≈ 0.949.

</details>

## Where it shows up next

- [Semantic Notes Search](/projects/semantic-notes-search/), stages 2 and 3: term weighting changes the coordinates, and ranking compares them with a stable tie rule.
- Embeddings: learned dense vectors, usually compared by cosine.
- Attention: a transformer scores each query against each key with a dot product divided by √d, where d is the vector dimension ([Vaswani et al., 2017](https://arxiv.org/abs/1706.03762), section 3.2.1). Magnitude is allowed to matter there, and the division keeps the scores from growing with the dimension.

## Quick recall

<details>
<summary>Two documents have the same cosine with a query but different dot products. What is different about them?</summary>

Their lengths. One has the same proportions as the other, scaled up or down, like A and C above.

</details>

<details>
<summary>Why can't you compute a cosine for an empty document?</summary>

Its vector is all zeros, so its norm is 0 and the formula divides by zero. The behaviour has to be chosen and tested.

</details>

<details>
<summary>When does ranking by Euclidean distance give the same order as ranking by cosine?</summary>

When every vector is normalized to length 1, because then ‖a − b‖² = 2 − 2 cos θ.

</details>

<details>
<summary>Attention uses a scaled dot product, not cosine. What does that let a vector's magnitude do?</summary>

A larger query or key produces larger scores, so magnitude can carry signal. Dividing by √d stops the scores from growing just because the vectors have more dimensions.

</details>

## What's next

Lexical search builds directly on this: the next module weights each coordinate by how rare its word is (TF-IDF) before comparing. In the lab it is practised through [Semantic Notes Search](/projects/semantic-notes-search/).

## Sources

- Upstream lessons (MIT): [Linear algebra intuition](https://github.com/rohitg00/ai-engineering-from-scratch/tree/354f8e746e7b220ee93696c3739e50f1f9cadced/phases/01-math-foundations/01-linear-algebra-intuition), [Vectors and matrices](https://github.com/rohitg00/ai-engineering-from-scratch/tree/354f8e746e7b220ee93696c3739e50f1f9cadced/phases/01-math-foundations/02-vectors-matrices-operations), [Norms and distances](https://github.com/rohitg00/ai-engineering-from-scratch/tree/354f8e746e7b220ee93696c3739e50f1f9cadced/phases/01-math-foundations/14-norms-and-distances).
- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze, [*Introduction to Information Retrieval*](https://nlp.stanford.edu/IR-book/), Cambridge University Press, 2008, chapter 6: scoring, term weighting and the vector space model.
- Ashish Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.
- Microsoft, [TensorPrimitives](https://learn.microsoft.com/dotnet/api/system.numerics.tensors.tensorprimitives), .NET API reference.
