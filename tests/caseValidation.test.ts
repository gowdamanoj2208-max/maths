import { describe, expect, it } from "vitest";
import { validateCaseData } from "../src/engine/caseValidation";
import type { CaseFile } from "../src/data/cases";

const validCase = (): CaseFile => ({
  id: "sample",
  title: "Fictional case",
  difficulty: "Easy",
  focus: "Adjacency matrices",
  briefing: "A fictional archive record was altered.",
  entities: [
    {
      id: "s1",
      name: "Ari Vale",
      type: "Suspect",
      description: "Fictional archive clerk.",
    },
    {
      id: "e1",
      name: "Badge log",
      type: "Evidence",
      description: "A fictional timestamped record.",
    },
  ],
  links: [
    {
      id: "r1",
      source: "s1",
      target: "e1",
      type: "badge record",
      weight: 1,
      cost: 1,
      sourceEvidence: ["e1"],
    },
  ],
  events: [
    {
      id: "t1",
      time: "21:15",
      title: "Entry",
      description: "The badge reader logged an entry.",
      sourceEvidence: ["e1"],
    },
  ],
  interviews: [
    {
      id: "q1",
      person: "Ari Vale",
      question: "Where were you?",
      answer: "At the archive.",
    },
    {
      id: "q2",
      person: "Ari Vale",
      question: "About the badge log?",
      answer: "It records the entry event.",
      requiresEvidence: ["e1"],
      presentEvidence: "e1",
      revealsRelationships: ["r1"],
    },
  ],
  solution: "Ari Vale",
  solutionEvidence: ["e1"],
  solutionExplanation: "The authored record places the suspect at the archive.",
  motive: "The suspect wanted to conceal a fictional audit failure.",
  mathChallenge: {
    kind: "direct-link",
    source: "s1",
    target: "e1",
    question: "Is the direct relationship present?",
    requiresEvidence: ["e1"],
  },
});

describe("custom case structural validation", () => {
  it("accepts a complete linked case with a solution, interview and math challenge", () => {
    expect(validateCaseData(validCase())).toMatchObject({
      valid: true,
      errors: [],
    });
  });

  it("accepts mixed relationship direction and rejects invalid direction values", () => {
    const value = validCase();
    value.directed = true;
    value.links[0].directed = false;
    expect(validateCaseData(value)).toMatchObject({ valid: true, errors: [] });
    (value.links[0] as unknown as Record<string, unknown>).directed = "sometimes";
    expect(validateCaseData(value).errors).toContain(
      "Relationship 1 direction must be a boolean when specified.",
    );
  });

  it("rejects duplicate identifiers and broken references", () => {
    const value = validCase();
    value.entities.push({
      id: "s1",
      name: "Duplicate",
      type: "Suspect",
      description: "Another person.",
    });
    value.links.push({
      id: "r2",
      source: "s1",
      target: "missing",
      type: "invalid link",
    });
    expect(validateCaseData(value).errors.join(" ")).toMatch(
      /Duplicate identifier/,
    );
    expect(validateCaseData(value).errors.join(" ")).toMatch(
      /unknown target entity/,
    );
  });

  it("rejects circular evidence unlock dependencies", () => {
    const value = validCase();
    value.entities.push({
      id: "e2",
      name: "Follow-up record",
      type: "Evidence",
      description: "A second fictional record.",
    });
    value.interviews.push(
      {
        id: "q3",
        person: "Ari Vale",
        question: "About the second record?",
        answer: "It was filed later.",
        requiresEvidence: ["e1"],
        revealsEvidence: ["e2"],
      },
      {
        id: "q4",
        person: "Ari Vale",
        question: "About the first record?",
        answer: "It came first.",
        requiresEvidence: ["e2"],
        revealsEvidence: ["e1"],
      },
    );
    expect(validateCaseData(value).errors).toContain(
      "Evidence unlock rules contain a circular dependency.",
    );
  });

  it("requires every suspect and witness to have a gated follow-up", () => {
    const value = validCase();
    value.interviews = value.interviews.filter(
      (question) => question.id !== "q2",
    );
    expect(validateCaseData(value).errors).toContain(
      "Ari Vale needs an evidence-dependent follow-up question.",
    );
  });

  it("accepts a multi-stage branch gated by an interview, relationship and challenge", () => {
    const value = validCase();
    value.interviews.push({
      id: "q3",
      person: "Ari Vale",
      question: "What does the result establish?",
      answer: "It establishes a route, not intent.",
      requiresEvidence: ["e1"],
      requiresDialogue: ["q2"],
      requiresRelationships: ["r1"],
      requiresChallenge: true,
    });
    expect(validateCaseData(value)).toMatchObject({ valid: true, errors: [] });
  });

  it("rejects invalid and circular dialogue prerequisites", () => {
    const value = validCase();
    value.interviews.push(
      {
        id: "q3",
        person: "Ari Vale",
        question: "A later question?",
        answer: "A later answer.",
        requiresDialogue: ["q4"],
      },
      {
        id: "q4",
        person: "Ari Vale",
        question: "An earlier question?",
        answer: "An earlier answer.",
        requiresDialogue: ["q3"],
        requiresRelationships: ["missing-link"],
      },
    );
    const errors = validateCaseData(value).errors.join(" ");
    expect(errors).toMatch(/circular dependency/);
    expect(errors).toMatch(/invalid reference/);
  });

  it("rejects cyclic timeline ordering constraints", () => {
    const value = validCase();
    value.events.push({
      id: "t2",
      time: "22:15",
      title: "Second event",
      description: "A second event.",
      before: ["t1"],
    });
    value.events[0].before = ["t2"];
    expect(validateCaseData(value).errors).toContain(
      "Timeline ordering constraints contain a cycle.",
    );
  });
});
