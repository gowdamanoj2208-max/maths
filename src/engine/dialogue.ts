import type { InterviewQuestion } from "../data/cases";

export type DialogueProgress = {
  discovered: string[];
  asked: string[];
  presentedEvidence: string[];
  revealedRelationships: string[];
  challengeCompleted: boolean;
};

export function evidencePresentationKey(person: string, evidenceId: string) {
  return JSON.stringify([person, evidenceId]);
}

export function dialogueAvailability(
  question: InterviewQuestion,
  progress: DialogueProgress,
): { available: boolean; reason?: string } {
  if (
    !(question.requiresEvidence ?? []).every((id) =>
      progress.discovered.includes(id),
    )
  )
    return {
      available: false,
      reason: "Examine the relevant case records to unlock this question.",
    };
  if (
    !(question.requiresDialogue ?? []).every((id) => progress.asked.includes(id))
  )
    return {
      available: false,
      reason: "Ask the earlier question in this interview first.",
    };
  if (
    !(question.requiresRelationships ?? []).every((id) =>
      progress.revealedRelationships.includes(id),
    )
  )
    return {
      available: false,
      reason: "Establish the related case connection first.",
    };
  if (question.requiresChallenge && !progress.challengeCompleted)
    return {
      available: false,
      reason: "Solve the case mathematics challenge first.",
    };
  if (
    question.presentEvidence &&
    !progress.presentedEvidence.includes(
      evidencePresentationKey(question.person, question.presentEvidence),
    )
  )
    return {
      available: false,
      reason: "Present the relevant examined evidence to the subject.",
    };
  return { available: true };
}
