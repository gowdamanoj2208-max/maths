import { describe, expect, it } from "vitest";
import {
  evaluateChallenge,
  challengeIsUnlocked,
  challengeHints,
} from "../src/engine/challenges";
import type { Link, MathChallenge } from "../src/data/cases";

const nodes = ["s", "e", "t"];
const edges: Link[] = [
  { id: "r1", source: "s", target: "e", type: "record", weight: 1 },
  { id: "r2", source: "e", target: "t", type: "route", weight: 1 },
];
const run = (
  kind: MathChallenge["kind"],
  extras: Partial<MathChallenge> = {},
  directed = false,
) =>
  evaluateChallenge(
    { kind, question: "test", ...extras },
    nodes,
    edges,
    directed,
  );

describe("case math challenge evaluation", () => {
  it("calculates exact walk counts and shortest path lengths from the current graph", () => {
    expect(run("walk-count", { source: "s", target: "t", exponent: 2 })).toBe(
      "1",
    );
    expect(run("shortest-path", { source: "s", target: "t" })).toBe("2");
  });
  it("respects directed edge orientation for direct relationship tasks", () => {
    expect(run("direct-link", { source: "s", target: "e" }, true)).toBe("YES");
    expect(run("direct-link", { source: "e", target: "s" }, true)).toBe("NO");
  });
  it("uses relationship direction overrides in authored graph challenges", () => {
    const mixed: Link[] = [
      { id: "r1", source: "s", target: "e", type: "directed", directed: true },
      { id: "r2", source: "e", target: "t", type: "undirected", directed: false },
    ];
    expect(
      evaluateChallenge(
        { kind: "shortest-path", source: "t", target: "e", question: "route" },
        nodes,
        mixed,
        true,
      ),
    ).toBe("1");
    expect(
      evaluateChallenge(
        { kind: "shortest-path", source: "t", target: "s", question: "route" },
        nodes,
        mixed,
        true,
      ),
    ).toBe("-1");
  });
  it("derives component count and matrix rank instead of using fixed answers", () => {
    expect(run("component-count")).toBe("1");
    expect(run("matrix-rank")).toBe("2");
  });
  it("returns a deterministic centrality rank and evidence delta", () => {
    expect(run("centrality-rank", { source: "s" })).toMatch(/^[1-3]$/);
    const withEvidence: Link[] = [
      {
        id: "r3",
        source: "s",
        target: "t",
        type: "examined",
        weight: 1,
        sourceEvidence: ["e"],
      },
    ];
    expect(
      evaluateChallenge(
        {
          kind: "matrix-difference",
          question: "delta",
          requiresEvidence: ["e"],
        },
        ["s", "t"],
        withEvidence,
      ),
    ).toBe("2");
  });
  it("unlocks only after every authored prerequisite is discovered", () => {
    const task: MathChallenge = {
      kind: "matrix-rank",
      question: "rank",
      requiresEvidence: ["e", "t"],
    };
    expect(challengeIsUnlocked(task, ["e"])).toBe(false);
    expect(challengeIsUnlocked(task, ["e", "t"])).toBe(true);
  });
  it("provides two progressive hints for every supported challenge kind", () => {
    const kinds: MathChallenge["kind"][] = [
      "walk-count",
      "shortest-path",
      "direct-link",
      "component-count",
      "matrix-rank",
      "centrality-rank",
      "matrix-difference",
    ];
    for (const kind of kinds) {
      const hints = challengeHints(kind);
      expect(hints).toHaveLength(2);
      expect(hints[0].length).toBeGreaterThan(20);
      expect(hints[1].length).toBeGreaterThan(20);
      expect(hints[0]).not.toBe(hints[1]);
    }
  });
});
