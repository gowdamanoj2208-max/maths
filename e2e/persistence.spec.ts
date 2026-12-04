import { expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";
import { evaluateChallenge } from "../src/engine/challenges";

test("restores evidence, interviews, challenge work and timeline after refresh", async ({
  page,
}) => {
  const caseFile = cases.find((item) => item.id === "cipher")!;
  await page.goto("/case/cipher/evidence");
  while (await page.getByRole("button", { name: /Examine item: sealed evidence/ }).count())
    await page.getByRole("button", { name: /Examine item: sealed evidence/ }).first().click();

  await page.reload();
  await expect(
    page.locator(".evidence-card").filter({ hasText: "Badge access log" }),
  ).toContainText("Examined");

  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await page.getByRole("button", { name: /Ask question/ }).click();
  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await page.getByRole("button", { name: /Ask question/ }).click();
  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e4");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await page.getByRole("button", { name: /Ask question/ }).click();
  await page.reload();
  await expect(
    page.getByText("Persistent transcript history · 3 responses"),
  ).toBeVisible();
  await expect(
    page.locator(".qa").filter({ hasText: /fiber places my coat at the case/i }),
  ).toBeVisible();

  await page.goto("/case/cipher/timeline");
  const initialFirstEvent = await page.locator(".time-row h3").first().textContent();
  await page
    .locator(".time-row")
    .first()
    .getByRole("button", { name: /Move .* later/ })
    .click();
  const reorderedFirstEvent = await page.locator(".time-row h3").first().textContent();
  expect(reorderedFirstEvent).not.toBe(initialFirstEvent);
  await page.reload();
  await expect(page.locator(".time-row h3").first()).toHaveText(reorderedFirstEvent!);

  await page.goto("/case/cipher/verdict");
  const expected = evaluateChallenge(
    caseFile.mathChallenge!,
    caseFile.entities.map((entity) => entity.id),
    caseFile.links,
    caseFile.directed,
  );
  await page.getByLabel("RESPONSIBLE CHARACTER").selectOption({ label: caseFile.solution });
  for (const evidenceId of caseFile.solutionEvidence) {
    const name = caseFile.entities.find((entity) => entity.id === evidenceId)!.name;
    await page.getByLabel(new RegExp(name)).check();
  }
  await page.getByLabel("Mathematical challenge answer").fill(expected);
  await page.reload();
  await expect(page.getByLabel("Mathematical challenge answer")).toHaveValue(expected);
  await page.getByLabel("RESPONSIBLE CHARACTER").selectOption({ label: caseFile.solution });
  for (const evidenceId of caseFile.solutionEvidence) {
    const name = caseFile.entities.find((entity) => entity.id === evidenceId)!.name;
    await page.getByLabel(new RegExp(name)).check();
  }
  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);

  await page.goto("/case/gallery/evidence");
  await expect(page.getByRole("button", { name: /Examine item: sealed evidence/ }).first()).toBeVisible();
  await page.goto("/case/cipher/evidence");
  await expect(
    page.locator(".evidence-card").filter({ hasText: "Badge access log" }),
  ).toContainText("Examined");
});
