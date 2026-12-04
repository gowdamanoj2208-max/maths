import { describe, it, expect } from "vitest";
import {
  adjacency,
  classifyLinearSystem,
  componentWiseCentrality,
  components,
  determinant,
  dijkstra,
  degreeMetrics,
  eigenvectorCentrality,
  evidenceIncidence,
  gaussianElimination,
  incomingEigenvectorCentrality,
  inverse,
  matrixDifference,
  multiply,
  power,
  rank,
  reachabilityMatrix,
  shortestPath,
  solveLinearSystem,
  strongComponents,
  transpose,
} from "../src/engine/math";
const nodes = ["a", "b", "c"],
  edges = [
    { source: "a", target: "b" },
    { source: "b", target: "c" },
  ];
describe("matrix and graph engine", () => {
  it("builds a symmetric adjacency matrix", () =>
    expect(adjacency(nodes, edges)).toEqual([
      [0, 1, 0],
      [1, 0, 1],
      [0, 1, 0],
    ]));
  it("multiplies matrices and counts length two walks", () =>
    expect(power(adjacency(nodes, edges), 2)).toEqual([
      [1, 0, 1],
      [0, 2, 0],
      [1, 0, 1],
    ]));
  it("supports weighted directed links", () =>
    expect(
      adjacency(
        nodes,
        [{ source: "a", target: "b", weight: 3 }],
        true,
        true,
      )[0][1],
    ).toBe(3));
  it("finds paths and disconnected components", () => {
    expect(shortestPath(nodes, edges, "a", "c")).toEqual(["a", "b", "c"]);
    expect(components([...nodes, "d"], edges)).toHaveLength(2);
  });
  it("computes rank and rejects incompatible products", () => {
    expect(
      rank([
        [1, 2],
        [2, 4],
      ]),
    ).toBe(1);
    expect(() => multiply([[1, 2]], [[1, 2]])).toThrow();
  });
  it("solves systems and inverts nonsingular matrices", () => {
    expect(
      gaussianElimination([
        [1, 2],
        [2, 4],
      ]).rank,
    ).toBe(1);
    expect(
      solveLinearSystem(
        [
          [2, 1],
          [1, -1],
        ],
        [5, 1],
      ),
    ).toEqual([2, 1]);
    expect(
      inverse([
        [1, 2],
        [3, 4],
      ])[0][0],
    ).toBeCloseTo(-2);
  });
  it("reports converged eigenvector scores for a bipartite chain", () => {
    const result = eigenvectorCentrality(adjacency(nodes, edges));
    expect(result.converged).toBe(true);
    expect(result.residual).toBeLessThan(1e-7);
    expect(result.eigenvalue).toBeCloseTo(Math.sqrt(2), 6);
    expect(result.scores[1]).toBeGreaterThan(result.scores[0]);
  });
  it("supports identity powers and transpose", () => {
    expect(
      power(
        [
          [0, 1],
          [1, 0],
        ],
        0,
      ),
    ).toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(
      transpose([
        [1, 2, 3],
        [4, 5, 6],
      ]),
    ).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });
  it("calculates determinant and matrix differences", () => {
    expect(
      determinant([
        [1, 2],
        [3, 4],
      ]),
    ).toBe(-2);
    expect(matrixDifference([[1, 0]], [[1, 2]])).toEqual([[0, 2]]);
  });
  it("classifies unique, infinite and inconsistent systems", () => {
    expect(
      classifyLinearSystem(
        [
          [1, 0],
          [0, 1],
        ],
        [2, 3],
      ).kind,
    ).toBe("unique");
    expect(classifyLinearSystem([[1, 1]], [2]).kind).toBe("infinite");
    expect(classifyLinearSystem([[1], [1]], [1, 2]).kind).toBe("inconsistent");
  });
  it("handles directed paths, reachability and strong components", () => {
    const directed = [
      { source: "a", target: "b" },
      { source: "b", target: "a" },
      { source: "b", target: "c" },
    ];
    expect(shortestPath(nodes, directed, "c", "a", true)).toBeNull();
    expect(strongComponents(nodes, directed)).toEqual(
      expect.arrayContaining([expect.arrayContaining(["a", "b"]), ["c"]]),
    );
    expect(
      reachabilityMatrix(adjacency(nodes, directed, false, true), false)[0][2],
    ).toBe(true);
  });
  it("supports per-relationship direction overrides in mixed graphs", () => {
    const mixed = [
      { source: "a", target: "b", directed: true },
      { source: "b", target: "c", directed: false },
    ];
    expect(adjacency(nodes, mixed, false, true)).toEqual([
      [0, 1, 0],
      [0, 0, 1],
      [0, 1, 0],
    ]);
    expect(shortestPath(nodes, mixed, "c", "a", true)).toBeNull();
    expect(shortestPath(nodes, mixed, "c", "b", true)).toEqual(["c", "b"]);
    expect(strongComponents(nodes, mixed, true)).toEqual(
      expect.arrayContaining([expect.arrayContaining(["b", "c"]), ["a"]]),
    );
    expect(
      dijkstra(
        nodes,
        [
          { source: "a", target: "b", cost: 2, directed: true },
          { source: "b", target: "c", cost: 3, directed: false },
        ],
        "c",
        "b",
        true,
      ),
    ).toEqual({ path: ["c", "b"], cost: 3 });
    expect(
      dijkstra(
        nodes,
        [
          { source: "a", target: "b", cost: 2, directed: true },
          { source: "b", target: "c", cost: 3, directed: false },
        ],
        "c",
        "a",
        true,
      ),
    ).toBeNull();
  });
  it("uses explicit traversal cost for Dijkstra", () => {
    expect(
      dijkstra(
        ["a", "b", "c"],
        [
          { source: "a", target: "b", cost: 4 },
          { source: "a", target: "c", cost: 1 },
          { source: "c", target: "b", cost: 1 },
        ],
        "a",
        "b",
      ),
    ).toEqual({ path: ["a", "c", "b"], cost: 2 });
    expect(() =>
      dijkstra(["a", "b"], [{ source: "a", target: "b", cost: -1 }], "a", "b"),
    ).toThrow();
  });
  it("creates signed evidence incidence and component centrality", () => {
    expect(
      evidenceIncidence(
        ["e1"],
        ["s1"],
        [{ source: "e1", target: "s1", type: "contradicts" }],
        true,
      ),
    ).toEqual([[-1]]);
    expect(components(["a", "b"], [])).toHaveLength(2);
  });
  it("handles zero graphs and incoming directed scores", () => {
    expect(
      eigenvectorCentrality([
        [0, 0],
        [0, 0],
      ]).scores,
    ).toEqual([0, 0]);
    expect(
      incomingEigenvectorCentrality([
        [0, 1],
        [0, 0],
      ]).eigenvalue,
    ).toBeCloseTo(0);
    expect(componentWiseCentrality(["a", "b"], [])).toHaveLength(2);
  });
  it("checks self-loops, directed degrees and invalid node references", () => {
    expect(
      adjacency(["a"], [{ source: "a", target: "a", weight: 3 }], true),
    ).toEqual([[3]]);
    expect(() => adjacency(["a"], [{ source: "a", target: "b" }])).toThrow();
    expect(adjacency(nodes, edges, false, true)[0][1]).toBe(1);
    expect(adjacency(nodes, edges, false, true)[1][0]).toBe(0);
  });
  it("rejects singular inverses and non-finite arithmetic", () => {
    expect(() =>
      inverse([
        [1, 2],
        [2, 4],
      ]),
    ).toThrow();
    expect(() => multiply([[Infinity]], [[1]])).toThrow();
    expect(() => reachabilityMatrix([[NaN]])).toThrow();
  });
  it("separates binary degree from weighted strength", () => {
    const m = adjacency(
      ["a", "b"],
      [{ source: "a", target: "b", weight: 4 }],
      true,
    );
    expect(degreeMetrics(m).degree).toEqual([1, 1]);
    expect(degreeMetrics(m).strength).toEqual([4, 4]);
  });
  it("handles empty graphs, verifies RREF, and reports iteration-limit nonconvergence", () => {
    expect(adjacency([], [])).toEqual([]);
    expect(components([], [])).toEqual([]);
    expect(rank([])).toBe(0);
    expect(
      gaussianElimination([
        [1, 2, 3],
        [2, 4, 7],
      ]),
    ).toEqual({
      matrix: [
        [1, 2, 0],
        [0, 0, 1],
      ],
      pivots: [0, 2],
      rank: 2,
    });

    const limited = eigenvectorCentrality(adjacency(nodes, edges), 1e-12, 1);
    expect(limited.converged).toBe(false);
    expect(limited.iterations).toBe(1);
    expect(limited.residual).toBeGreaterThan(0);
  });
});
