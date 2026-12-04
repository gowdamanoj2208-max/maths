# CrimeMatrix Viva Guide

## Matrices and graph theory

1. **What is an adjacency matrix?**\
   It is a square table that records whether each ordered pair of entities has a relationship, and can store relationship weights.

2. **What does `A[i,j]` mean in CrimeMatrix?**\
   For the stable entity ordering, it represents a relationship from entity `i` to entity `j`.

3. **How does an undirected relationship appear in a matrix?**\
   Its two endpoint entries mirror one another, so `A[i,j]` and `A[j,i]` receive the same value.

4. **How does a directed relationship differ?**\
   Direction is preserved; the reverse entry is not added unless a reverse edge is separately authored.

5. **How does the application support mixed direction?**\
   Every relationship can inherit the case default or override it as directed or undirected.

6. **What is the difference between binary and weighted mode?**\
   Binary mode records an edge as one; weighted mode sums its authored nonnegative strengths.

7. **What is matrix multiplication?**\
   `C[i,j]` is the sum of `A[i,k] × B[k,j]` over all intermediate indices `k`.

8. **What does `A²[i,j]` count?**\
   It counts walks of exactly two relationship edges from entity `i` to entity `j`.

9. **What is the difference between a walk and a simple path?**\
   A walk may repeat vertices or edges; a simple path does not repeat vertices.

10. **Why is `A⁰` the identity matrix?**\
    A zero-length walk stays at the same vertex, represented by ones on the diagonal and zeros elsewhere.

11. **How are matrix powers computed in CrimeMatrix?**\
    The engine uses exponentiation by squaring and supports exponents from zero through eight.

## Graph algorithms

12. **How does the game find a shortest path by number of edges?**\
    It uses breadth-first search, which explores vertices layer by layer in an unweighted graph.

13. **When does the game use Dijkstra's algorithm?**\
    It uses Dijkstra for least-cost routes when relationships have explicit finite, nonnegative traversal costs.

14. **Why are relationship strength and traversal cost separate?**\
    Strength describes an authored relationship measure; cost describes how expensive an edge is to traverse. They mean different things.

15. **What is reachability?**\
    It indicates whether one vertex can be reached from another through one or more relationships, using Boolean transitive closure.

16. **What is a weakly connected component?**\
    It is a connected group found while ignoring edge direction.

17. **What is a strongly connected component?**\
    It is a group in which vertices are mutually reachable while respecting directed edges.

18. **What do degree and strength measure?**\
    Degree counts incident relationships; strength sums their weights. Directed graphs can report separate incoming and outgoing measures.

## Centrality and linear algebra

19. **What does eigenvector centrality measure?**\
    It scores a vertex based on its connections to other high-scoring vertices in the current graph.

20. **How does the engine estimate centrality?**\
    It uses normalized power iteration on `A + I` and reports an eigenvalue estimate, convergence information, and residual.

21. **Why does the algorithm use `A + I`?**\
    Adding the identity helps avoid period-two oscillation in bipartite networks while leaving eigenvectors unchanged.

22. **Why is centrality not evidence of guilt?**\
    It describes structural prominence in the visible network, not intent, causation, or proof. Verdict evidence must support the conclusion.

23. **What is matrix rank?**\
    Rank is the number of pivot positions, or independent rows/columns, in a matrix.

24. **What does reduced row-echelon form help show?**\
    It makes pivots and dependent rows visible and supports rank and linear-system analysis.

25. **Why does Gaussian elimination use pivoting?**\
    Partial pivoting selects a larger available pivot to improve numerical stability.

26. **When does a matrix have an inverse?**\
    A square matrix has an inverse when it is nonsingular; CrimeMatrix rejects inversion of singular matrices.

27. **How are linear systems classified?**\
    The engine distinguishes a unique solution, infinitely many solutions, and an inconsistent system.

28. **What does the evidence-incidence matrix represent?**\
    It records authored relationships between evidence items and suspects, with an optional signed value for an authored contradiction.

## The application

29. **How does evidence discovery synchronize the graph and matrix?**\
    Both views derive from the same evidence-visible entities and relationships, so newly discovered records update both calculations and graph state.

30. **How is the verdict scored?**\
    It allocates 30 points to conclusion, 30 to selected supported evidence, 20 to authored timeline constraints, and 20 to the computed case challenge.
