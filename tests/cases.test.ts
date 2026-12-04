import { describe, it, expect } from "vitest";
import { cases } from "../src/data/cases";
import { adjacency, power } from "../src/engine/math";
import { validateCaseData } from "../src/engine/caseValidation";
describe("authored case data", () => {
  it("contains five distinct cases, solutions and mathematics tasks", () => {
    expect(new Set(cases.map((c) => c.title)).size).toBe(5);
    expect(new Set(cases.map((c) => c.solution)).size).toBe(5);
    expect(new Set(cases.map((c) => c.mathChallenge?.kind)).size).toBe(5);
  });
  it("has structurally valid evidence chains, interviews and playable graph routes", () => {
    for (const c of cases) {
      expect(validateCaseData(c), `${c.title} validation`).toMatchObject({
        valid: true,
        errors: [],
      });
      const ids = new Set(c.entities.map((e) => e.id));
      expect(c.solutionEvidence.length).toBeGreaterThanOrEqual(3);
      for (const id of c.solutionEvidence) expect(ids.has(id)).toBe(true);
      for (const edge of c.links)
        for (const source of edge.sourceEvidence ?? [])
          expect(ids.has(source)).toBe(true);
      const nodeIds = c.entities.map((e) => e.id),
        a = adjacency(nodeIds, c.links, false, c.directed ?? false),
        i = nodeIds.indexOf("s1"),
        j = nodeIds.indexOf("l1");
      expect(power(a, 2)[i][j]).toBeGreaterThan(0);
      expect(
        c.interviews.some(
          (q) => q.person === c.solution && !q.requiresEvidence?.length,
        ),
      ).toBe(true);
      expect(
        c.interviews.some(
          (q) => q.person === c.solution && q.requiresEvidence?.length,
        ),
      ).toBe(true);
    }
  });
  it("gives every cast member a unique opening and evidence-gated follow-up", () => {
    for (const c of cases) {
      const people = [
        ...new Set(c.interviews.map((question) => question.person)),
      ];
      for (const person of people) {
        const dialogue = c.interviews.filter(
          (question) => question.person === person,
        );
        expect(dialogue.length, `${c.id}: ${person} dialogue count`).toBeGreaterThanOrEqual(
          2,
        );
        expect(
          new Set(dialogue.map((question) => question.question)).size,
        ).toBe(dialogue.length);
        expect(new Set(dialogue.map((question) => question.answer)).size).toBe(
          dialogue.length,
        );
        expect(
          dialogue.some((question) => !question.requiresEvidence?.length),
        ).toBe(true);
        expect(
          dialogue.some(
            (question) =>
              question.requiresEvidence?.length &&
              question.presentEvidence &&
              question.revealsEvidence?.length &&
              question.revealsRelationships?.length,
          ),
        ).toBe(true);
      }
    }
  });

  it("provides a second clue route and math-gated culprit reflection in every case", () => {
    for (const c of cases) {
      const alternate = c.interviews.find((question) =>
        question.id?.startsWith(`route-${c.id}-`),
      );
      const witness = c.entities.find((entity) => entity.type === "Witness");
      const witnessOpening = c.interviews.find(
        (question) =>
          question.person === witness?.name &&
          question.id?.startsWith(`opening-${c.id}-`),
      );
      expect(alternate, `${c.id} alternate route`).toMatchObject({
        requiresEvidence: ["e2"],
        presentEvidence: "e2",
        requiresDialogue: [witnessOpening?.id],
        revealsEvidence: ["e3"],
      });

      const clarification = c.interviews.find((question) =>
        question.id?.startsWith(`clarify-${c.id}-`),
      );
      expect(clarification?.requiresEvidence).toEqual(["e1", "e4"]);
      expect(clarification?.requiresDialogue?.length).toBe(1);
      expect(clarification?.requiresRelationships?.length).toBe(1);

      const epilogue = c.interviews.find((question) =>
        question.id?.startsWith(`math-${c.id}-`),
      );
      expect(epilogue?.requiresChallenge).toBe(true);
    }
  });
});
