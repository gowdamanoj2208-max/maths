import { describe, expect, it } from "vitest";
import type { InterviewQuestion } from "../src/data/cases";
import {
  dialogueAvailability,
  evidencePresentationKey,
  type DialogueProgress,
} from "../src/engine/dialogue";

const progress = (): DialogueProgress => ({
  discovered: [],
  asked: [],
  presentedEvidence: [],
  revealedRelationships: [],
  challengeCompleted: false,
});

describe("conditional interview availability", () => {
  it("requires each evidence item and subject-specific presentation", () => {
    const question: InterviewQuestion = {
      id: "q2",
      person: "Ari Vale",
      question: "What do the two records establish?",
      answer: "They establish an order, not intent.",
      requiresEvidence: ["e1", "e2"],
      presentEvidence: "e2",
    };
    const state = progress();
    state.discovered = ["e1"];
    expect(dialogueAvailability(question, state).reason).toMatch(/Examine/);
    state.discovered.push("e2");
    expect(dialogueAvailability(question, state).reason).toMatch(/Present/);
    state.presentedEvidence.push(evidencePresentationKey("Ren Ito", "e2"));
    expect(dialogueAvailability(question, state).available).toBe(false);
    state.presentedEvidence.push(evidencePresentationKey("Ari Vale", "e2"));
    expect(dialogueAvailability(question, state).available).toBe(true);
  });

  it("waits for the earlier response and verified relationship", () => {
    const question: InterviewQuestion = {
      id: "q3",
      person: "Ari Vale",
      question: "What did you omit?",
      answer: "The service corridor.",
      requiresDialogue: ["q2"],
      requiresRelationships: ["r4"],
    };
    const state = progress();
    expect(dialogueAvailability(question, state).reason).toMatch(/earlier/);
    state.asked.push("q2");
    expect(dialogueAvailability(question, state).reason).toMatch(/connection/);
    state.revealedRelationships.push("r4");
    expect(dialogueAvailability(question, state).available).toBe(true);
  });

  it("locks challenge epilogues until a correct challenge is saved", () => {
    const question: InterviewQuestion = {
      id: "q4",
      person: "Ari Vale",
      question: "Does the matrix prove guilt?",
      answer: "No, it only describes structure.",
      requiresChallenge: true,
    };
    const state = progress();
    expect(dialogueAvailability(question, state).reason).toMatch(/mathematics/);
    state.challengeCompleted = true;
    expect(dialogueAvailability(question, state).available).toBe(true);
  });
});
