# Mathematics in CrimeMatrix

## Adjacency and walk counts

A case defines a stable order of entity IDs. A[i,j] is nonzero when a relationship joins or points from i to j. Each relationship can inherit the case's direction default or override it as directed/undirected. Undirected links mirror their matrix entries; directed links retain their orientation, so one case can contain both. Binary mode sets an existing edge to one, while weighted mode sums finite nonnegative authored strengths. Parallel binary links collapse. A self-loop contributes once to a diagonal entry.

Matrix multiplication is C[i,j] = sum over k of A[i,k]B[k,j]. For the chain A—B—C:

    A       A²
    0 1 0   1 0 1
    1 0 1   0 2 0
    0 1 0   1 0 1

The value A²[0,2] = 1 is one walk of exactly two relationship edges from the first to the third entity. A walk may revisit a vertex; it is not necessarily a simple path. A⁰ is the identity. Powers 0 through 8 are computed by exponentiation by squaring and derive from the currently visible graph.

## Paths and components

- Breadth-first search returns a minimum-edge path.
- Dijkstra uses an explicit finite, nonnegative traversal cost stored separately from relationship strength.
- Reachability is Boolean transitive closure; the caller chooses whether a zero-length self-reachability is included.
- Weak components treat relationships as undirected; strong components use directed reachability.
- Degree counts adjacent nodes. A graph with directed arcs reports in/out degree and strength; weighted undirected mode reports strength separately from degree.

## Centrality

Power iteration estimates an eigenvector of A. Iteration uses A + I to avoid period-two oscillation on bipartite graphs; adding the identity leaves eigenvectors unchanged and shifts eigenvalues by one. The engine reports normalized scores, the eigenvalue estimate for A, convergence, iteration count, and residual norm ||Ax − λx||₂. Zero graphs receive zero scores. Component-wise analysis helps expose ambiguity in disconnected networks. A structural score is not evidence of criminal responsibility.

## Linear algebra

- Matrix rank and Gaussian elimination use partial pivoting and a tolerance.
- Elimination returns reduced row-echelon form, pivot columns, and rank.
- Gauss–Jordan inversion rejects singular matrices.
- Determinants use pivoted elimination.
- Linear systems are classified as unique, underdetermined, or inconsistent; the convenience solver returns a vector only for a unique system.
- Matrix comparison aligns entity order and computes after minus before.
- Evidence-incidence matrices encode authored evidence-to-suspect links; signed mode uses −1 for an authored contradiction.

These calculations describe relationships authored in the fictional case. They do not establish the truth of a statement.

## Case tasks

The built-in cases use different tasks: a two-step walk count, shortest-path length, directed direct-link question, matrix rank, and connected-component count. A challenge is computed from the active discovered graph and becomes available only after its evidence prerequisites are met. The engine also supports centrality rank and matrix-difference tasks for custom cases.

## Numerical bounds

Powers are limited to exponent 8. Custom validation caps cases at 100 entities, 500 relationships, and 200 timeline events. Invalid dimensions, non-finite values, negative weights/costs, unknown references, and singular inverses are rejected. Floating-point calculations use tolerances; numerical behavior beyond the authored tests should receive further review.
