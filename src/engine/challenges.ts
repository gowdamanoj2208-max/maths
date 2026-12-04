import type { MathChallenge, Link } from "../data/cases";
import {
  adjacency,
  components,
  matrixDifference,
  eigenvectorCentrality,
  incomingEigenvectorCentrality,
  power,
  rank,
  shortestPath,
} from "./math";

export function evaluateChallenge(
  challenge: MathChallenge,
  nodes: string[],
  edges: Link[],
  directed = false,
): string {
  const effectiveDirected = edges.some((edge) => edge.directed ?? directed);
  const matrix = adjacency(nodes, edges, false, directed);
  const index = new Map(nodes.map((id, i) => [id, i] as const));
  switch (challenge.kind) {
    case "walk-count": {
      const from = index.get(challenge.source ?? ""),
        to = index.get(challenge.target ?? "");
      if (from === undefined || to === undefined) return "0";
      return String(power(matrix, challenge.exponent ?? 2)[from][to]);
    }
    case "shortest-path": {
      const path = shortestPath(
        nodes,
        edges,
        challenge.source ?? "",
        challenge.target ?? "",
        directed,
      );
      return String(path ? path.length - 1 : -1);
    }
    case "direct-link": {
      const from = index.get(challenge.source ?? ""),
        to = index.get(challenge.target ?? "");
      return from !== undefined && to !== undefined && matrix[from][to] !== 0
        ? "YES"
        : "NO";
    }
    case "component-count":
      return String(components(nodes, edges).length);
    case "matrix-rank":
      return String(rank(matrix));
    case "centrality-rank": {
      const target = index.get(challenge.source ?? "");
      if (target === undefined) return String(nodes.length);
      const result = effectiveDirected
        ? incomingEigenvectorCentrality(matrix)
        : eigenvectorCentrality(matrix);
      const order = result.scores
        .map((score, i) => ({ score, i }))
        .sort((a, b) => b.score - a.score || a.i - b.i);
      return String(order.findIndex((entry) => entry.i === target) + 1);
    }
    case "matrix-difference": {
      const clue = challenge.requiresEvidence?.[0];
      const beforeNodes = nodes.filter((id) => id !== clue);
      const beforeIds = new Set(beforeNodes);
      const beforeEdges = edges.filter(
        (edge) =>
          !edge.sourceEvidence?.includes(clue ?? "") &&
          beforeIds.has(edge.source) &&
          beforeIds.has(edge.target),
      );
      const before = adjacency(beforeNodes, beforeEdges, false, directed);
      const after = adjacency(nodes, edges, false, directed);
      const beforeIndex = new Map(beforeNodes.map((id, i) => [id, i] as const));
      const alignedBefore = nodes.map((rowId) =>
        nodes.map((columnId) => {
          const i = beforeIndex.get(rowId),
            j = beforeIndex.get(columnId);
          return i === undefined || j === undefined ? 0 : before[i][j];
        }),
      );
      return String(
        matrixDifference(alignedBefore, after)
          .flat()
          .reduce((sum, value) => sum + Math.abs(value), 0),
      );
    }
  }
}

export function challengeIsUnlocked(
  challenge: MathChallenge,
  discovered: string[],
): boolean {
  return (challenge.requiresEvidence ?? []).every((id) =>
    discovered.includes(id),
  );
}

const challengeHintText: Record<MathChallenge["kind"], [string, string]> = {
  "walk-count": [
    "Look at the source row and target column. The selected matrix power counts exact-length walks, including routes that revisit an entity.",
    "For A², sum A[source, middle] × A[middle, target] across every possible intermediate entity.",
  ],
  "shortest-path": [
    "Count verified relationship edges along candidate routes. Relationship strength is not traversal distance.",
    "Compare the number of edges, not the total weight; disconnected endpoints have no finite path.",
  ],
  "direct-link": [
    "Inspect the ordered entry A[source, target] in the visible graph.",
    "In a directed case, check that exact direction; a reverse relationship is a different matrix entry.",
  ],
  "component-count": [
    "A component is a maximal group whose entities are connected by some path.",
    "Count groups after following links between all visible entities; do not count isolated entities as part of a different group.",
  ],
  "matrix-rank": [
    "Use row reduction on the currently visible adjacency matrix.",
    "The rank is the number of pivot rows (equivalently, nonzero rows in reduced row-echelon form).",
  ],
  "centrality-rank": [
    "Compare the eigenvector-centrality scores of the named entity with the other visible entities.",
    "Sort scores from highest to lowest; equal scores retain the stable entity order.",
  ],
  "matrix-difference": [
    "Compare the before and after matrices using the same entity order.",
    "Sum the absolute changes in each aligned entry; newly visible rows and columns begin at zero.",
  ],
};

export function challengeHints(kind: MathChallenge["kind"]): [string, string] {
  return challengeHintText[kind];
}
