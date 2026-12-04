import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Link } from "../data/cases";
import { evidencePresentationKey } from "../engine/dialogue";

type State = {
  active: string;
  discovered: Record<string, string[]>;
  notes: Record<string, string>;
  completed: Record<string, number>;
  timelineOrder: Record<string, string[]>;
  hypotheses: Record<string, Link[]>;
  revealedRelationships: Record<string, string[]>;
  askedDialogues: Record<string, string[]>;
  presentedEvidence: Record<string, string[]>;
  matrixSelection: Record<string, string[]>;
  challengeCompleted: Record<string, boolean>;
  setActive: (id: string) => void;
  discover: (caseId: string, id: string) => void;
  note: (id: string, value: string) => void;
  complete: (id: string, score: number) => void;
  setTimelineOrder: (id: string, order: string[]) => void;
  addHypothesis: (caseId: string, edge: Link) => void;
  removeHypothesis: (caseId: string, edgeId: string) => void;
  askDialogue: (caseId: string, id: string) => void;
  presentEvidence: (caseId: string, id: string, person: string) => void;
  revealRelationship: (caseId: string, id: string) => void;
  setMatrixSelection: (caseId: string, ids: string[]) => void;
  completeChallenge: (caseId: string) => void;
  reset: (id: string) => void;
};

const objectValue = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

function stringArrayRecord(value: unknown): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(objectValue(value))
      .filter(([, item]) => Array.isArray(item))
      .map(([key, item]) => [
        key,
        (item as unknown[]).filter(
          (entry): entry is string => typeof entry === "string",
        ),
      ]),
  );
}

function persistedState(value: unknown): Partial<State> {
  const raw = objectValue(value);
  const validValues = <T>(
    input: unknown,
    valid: (entry: unknown) => entry is T,
  ): Record<string, T> =>
    Object.fromEntries(
      Object.entries(objectValue(input)).filter(([, entry]) => valid(entry)),
    ) as Record<string, T>;
  const hypotheses = Object.fromEntries(
    Object.entries(objectValue(raw.hypotheses))
      .filter(([, entries]) => Array.isArray(entries))
      .map(([key, entries]) => [
        key,
        (entries as unknown[]).filter(
          (entry): entry is Link =>
            Boolean(entry) &&
            typeof entry === "object" &&
            typeof (entry as Link).id === "string" &&
            typeof (entry as Link).source === "string" &&
            typeof (entry as Link).target === "string" &&
            typeof (entry as Link).type === "string" &&
            typeof (entry as Link).weight === "number" &&
            Number.isFinite((entry as Link).weight),
        ),
      ]),
  ) as Record<string, Link[]>;
  return {
    active:
      typeof raw.active === "string" && raw.active.trim()
        ? raw.active
        : "cipher",
    discovered: stringArrayRecord(raw.discovered),
    notes: validValues(raw.notes, (entry): entry is string => typeof entry === "string"),
    completed: validValues(
      raw.completed,
      (entry): entry is number =>
        typeof entry === "number" && Number.isFinite(entry) && entry >= 0 && entry <= 100,
    ),
    timelineOrder: stringArrayRecord(raw.timelineOrder),
    hypotheses,
    revealedRelationships: stringArrayRecord(raw.revealedRelationships),
    askedDialogues: stringArrayRecord(raw.askedDialogues),
    presentedEvidence: stringArrayRecord(raw.presentedEvidence),
    matrixSelection: stringArrayRecord(raw.matrixSelection),
    challengeCompleted: validValues(
      raw.challengeCompleted,
      (entry): entry is boolean => typeof entry === "boolean",
    ),
  };
}

const recoveryNoticeKey = "crimematrix-save-recovery-notice";
const saveStorage = createJSONStorage(() => ({
  getItem: (name: string) => {
    const value = localStorage.getItem(name);
    if (value === null) return null;
    try {
      JSON.parse(value);
      return value;
    } catch {
      const backupKey = `${name}-corrupt-backup`;
      if (localStorage.getItem(backupKey) === null)
        localStorage.setItem(backupKey, value);
      localStorage.setItem(
        recoveryNoticeKey,
        `A damaged save was copied to ${backupKey}. This investigation opened with fresh progress; the backup remains in this browser's local storage.`,
      );
      return null;
    }
  },
  setItem: (name: string, value: string) => localStorage.setItem(name, value),
  removeItem: (name: string) => localStorage.removeItem(name),
}));

export const useGame = create<State>()(
  persist(
    (set) => ({
      active: "cipher",
      discovered: {},
      notes: {},
      completed: {},
      timelineOrder: {},
      hypotheses: {},
      revealedRelationships: {},
      askedDialogues: {},
      presentedEvidence: {},
      matrixSelection: {},
      challengeCompleted: {},
      setActive: (active) => set({ active }),
      discover: (caseId, id) =>
        set((s) => ({
          discovered: {
            ...s.discovered,
            [caseId]: [...new Set([...(s.discovered[caseId] ?? []), id])],
          },
        })),
      note: (id, value) => set((s) => ({ notes: { ...s.notes, [id]: value } })),
      complete: (id, score) =>
        set((s) => ({ completed: { ...s.completed, [id]: score } })),
      setTimelineOrder: (id, order) =>
        set((s) => ({ timelineOrder: { ...s.timelineOrder, [id]: order } })),
      addHypothesis: (caseId, edge) =>
        set((s) => ({
          hypotheses: {
            ...s.hypotheses,
            [caseId]: [
              ...(s.hypotheses[caseId] ?? []).filter(
                (item) => item.id !== edge.id,
              ),
              edge,
            ],
          },
        })),
      removeHypothesis: (caseId, edgeId) =>
        set((s) => ({
          hypotheses: {
            ...s.hypotheses,
            [caseId]: (s.hypotheses[caseId] ?? []).filter(
              (edge) => edge.id !== edgeId,
            ),
          },
        })),
      revealRelationship: (caseId, id) =>
        set((s) => ({
          revealedRelationships: {
            ...s.revealedRelationships,
            [caseId]: [
              ...new Set([...(s.revealedRelationships[caseId] ?? []), id]),
            ],
          },
        })),
      askDialogue: (caseId, id) =>
        set((s) => ({
          askedDialogues: {
            ...s.askedDialogues,
            [caseId]: [...new Set([...(s.askedDialogues[caseId] ?? []), id])],
          },
        })),
      presentEvidence: (caseId, id, person) =>
        set((s) => ({
          presentedEvidence: {
            ...s.presentedEvidence,
            [caseId]: [
              ...new Set([
                ...(s.presentedEvidence[caseId] ?? []),
                evidencePresentationKey(person, id),
              ]),
            ],
          },
        })),
      setMatrixSelection: (caseId, ids) =>
        set((s) => ({
          matrixSelection: { ...s.matrixSelection, [caseId]: ids },
        })),
      completeChallenge: (caseId) =>
        set((s) => ({
          challengeCompleted: { ...s.challengeCompleted, [caseId]: true },
        })),
      reset: (id) =>
        set((s) => ({
          discovered: { ...s.discovered, [id]: [] },
          completed: Object.fromEntries(
            Object.entries(s.completed).filter(([key]) => key !== id),
          ),
          timelineOrder: Object.fromEntries(
            Object.entries(s.timelineOrder).filter(([key]) => key !== id),
          ),
          hypotheses: { ...s.hypotheses, [id]: [] },
          askedDialogues: { ...s.askedDialogues, [id]: [] },
          presentedEvidence: { ...s.presentedEvidence, [id]: [] },
          revealedRelationships: { ...s.revealedRelationships, [id]: [] },
          matrixSelection: { ...s.matrixSelection, [id]: [] },
          challengeCompleted: { ...s.challengeCompleted, [id]: false },
          notes: Object.fromEntries(
            Object.entries(s.notes).filter(
              ([key]) => !key.startsWith(id + ":"),
            ),
          ),
        })),
    }),
    {
      name: "crimematrix-save",
      version: 4,
      storage: saveStorage,
      migrate: (persisted: unknown, version) => {
        const safe = persistedState(persisted);
        if (version < 3)
          safe.presentedEvidence = Object.fromEntries(
            Object.keys(safe.presentedEvidence ?? {}).map((caseId) => [caseId, []]),
          );
        return safe as State;
      },
      merge: (persisted, current) => ({
        ...current,
        ...persistedState(persisted),
      }),
    },
  ),
);
