import { expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";
import { evaluateChallenge } from "../src/engine/challenges";

test("wrong verdict and answer receive feedback; corrected submissions replace the score", async ({
  page,
}) => {
  const caseFile = cases.find((item) => item.id === "cipher")!;
  await page.goto("/case/cipher/evidence");
  while (await page.getByRole("button", { name: /Examine item: sealed evidence/ }).count()) {
    await page.getByRole("button", { name: /Examine item: sealed evidence/ }).first().click();
  }

  await page.goto("/case/cipher/timeline");
  const intendedOrder = caseFile.events.map((event) => event.id);
  const workingOrder = [...intendedOrder].reverse();
  for (let target = 0; target < intendedOrder.length; target++) {
    const event = caseFile.events[target];
    let current = workingOrder.indexOf(event.id);
    while (current > target) {
      await page
        .locator(".time-row")
        .filter({ hasText: event.title })
        .getByRole("button", { name: `Move ${event.title} earlier` })
        .click();
      [workingOrder[current - 1], workingOrder[current]] = [
        workingOrder[current],
        workingOrder[current - 1],
      ];
      current--;
    }
  }

  await page.goto("/case/cipher/verdict");
  const expected = evaluateChallenge(
    caseFile.mathChallenge!,
    caseFile.entities.map((entity) => entity.id),
    caseFile.links,
    caseFile.directed,
  );
  const wrongSuspect = caseFile.entities.find(
    (entity) => entity.type === "Suspect" && entity.name !== caseFile.solution,
  )!;
  await page
    .getByLabel("RESPONSIBLE CHARACTER")
    .selectOption({ label: wrongSuspect.name });
  await page
    .getByLabel("Mathematical challenge answer")
    .fill(String(Number(expected) + 1));
  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await expect(page.getByRole("alert")).toContainText(/does not match/);
  await expect(page.locator(".verdict-result.incorrect")).toBeVisible();
  const incorrectScore = (await page.locator(".verdict-result b").innerText())
    .replace(/\s/g, "");
  expect(incorrectScore).not.toBe("100/100");

  await page
    .getByLabel("RESPONSIBLE CHARACTER")
    .selectOption({ label: caseFile.solution });
  for (const evidenceId of caseFile.solutionEvidence) {
    const name = caseFile.entities.find((entity) => entity.id === evidenceId)!.name;
    await page.getByLabel(new RegExp(name)).check();
  }
  await page.getByLabel("Mathematical challenge answer").fill(expected);
  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await expect(page.getByText(/100\s*\/\s*100/)).toBeVisible();
  const savedScore = await page.locator(".verdict-result b").innerText();

  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await expect(page.locator(".verdict-result b")).toHaveText(savedScore);
});
