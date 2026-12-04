import { beforeEach, describe, expect, it } from "vitest";
import { useGame } from "../src/stores/game";

describe("persisted case investigation state", () => {
  beforeEach(() => {
    localStorage.clear();
    useGame.getState().reset("store-test-a");
    useGame.getState().reset("store-test-b");
  });

  it("deduplicates interview and evidence presentation rewards", () => {
    const state = useGame.getState();
    state.askDialogue("store-test-a", "q1");
    state.askDialogue("store-test-a", "q1");
    state.presentEvidence("store-test-a", "e1", "Ari Vale");
    state.presentEvidence("store-test-a", "e1", "Ari Vale");
    state.presentEvidence("store-test-a", "e1", "Ren Ito");
    expect(useGame.getState().askedDialogues["store-test-a"]).toEqual(["q1"]);
    expect(useGame.getState().presentedEvidence["store-test-a"]).toEqual([
      '["Ari Vale","e1"]',
      '["Ren Ito","e1"]',
    ]);
  });

  it("keeps discoveries, transcripts, timelines and hypotheses independent by case", () => {
    const state = useGame.getState();
    state.discover("store-test-a", "e1");
    state.askDialogue("store-test-a", "q1");
    state.setTimelineOrder("store-test-a", ["t1", "t2"]);
    state.completeChallenge("store-test-a");
    state.note("store-test-a:math-answer", "2");
    state.addHypothesis("store-test-a", {
      id: "h1",
      source: "s1",
      target: "e1",
      type: "theory",
      weight: 1,
      hypothesis: true,
    });
    expect(useGame.getState().discovered["store-test-b"] ?? []).toEqual([]);
    expect(useGame.getState().askedDialogues["store-test-b"] ?? []).toEqual([]);
    expect(useGame.getState().timelineOrder["store-test-b"]).toBeUndefined();
    expect(useGame.getState().hypotheses["store-test-b"] ?? []).toEqual([]);
    expect(useGame.getState().challengeCompleted["store-test-b"] ?? false).toBe(
      false,
    );
    expect(useGame.getState().challengeCompleted["store-test-a"]).toBe(true);
    expect(useGame.getState().notes["store-test-a:math-answer"]).toBe("2");
  });

  it("clears unscoped evidence presentations from the previous save version", async () => {
    localStorage.setItem(
      "crimematrix-save",
      JSON.stringify({
        state: { presentedEvidence: { legacy: ["e1"] } },
        version: 2,
      }),
    );

    await useGame.persist.rehydrate();

    expect(useGame.getState().presentedEvidence.legacy).toEqual([]);
  });

  it("preserves challenge progress and notes when migrating the previous version", async () => {
    localStorage.setItem(
      "crimematrix-save",
      JSON.stringify({
        state: {
          active: "cipher",
          notes: { "cipher:math-answer": "2" },
          challengeCompleted: { cipher: true },
          presentedEvidence: { cipher: ['["Mara Venn","e1"]'] },
        },
        version: 3,
      }),
    );

    await useGame.persist.rehydrate();

    expect(useGame.getState().challengeCompleted.cipher).toBe(true);
    expect(useGame.getState().notes["cipher:math-answer"]).toBe("2");
    expect(useGame.getState().presentedEvidence.cipher).toEqual([
      '["Mara Venn","e1"]',
    ]);
  });

  it("backs up malformed JSON and recovers incomplete current-version data", async () => {
    localStorage.setItem("crimematrix-save", "{ damaged");
    await useGame.persist.rehydrate();
    expect(localStorage.getItem("crimematrix-save-corrupt-backup")).toBe(
      "{ damaged",
    );
    expect(localStorage.getItem("crimematrix-save-recovery-notice")).toMatch(
      /copied to crimematrix-save-corrupt-backup/,
    );

    localStorage.setItem(
      "crimematrix-save",
      JSON.stringify({
        state: {
          active: "cipher",
          discovered: "not-an-array-record",
          notes: { "cipher:valid": "kept", "cipher:invalid": 7 },
          completed: { cipher: 120, gallery: 80 },
          challengeCompleted: { cipher: "yes", gallery: true },
        },
        version: 4,
      }),
    );
    await useGame.persist.rehydrate();
    expect(useGame.getState().discovered.cipher).toBeUndefined();
    expect(useGame.getState().notes).toMatchObject({ "cipher:valid": "kept" });
    expect(useGame.getState().completed).toMatchObject({ gallery: 80 });
    expect(useGame.getState().challengeCompleted).toMatchObject({
      gallery: true,
    });
  });
});
