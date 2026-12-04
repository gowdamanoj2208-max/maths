import { expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";
import { evaluateChallenge } from "../src/engine/challenges";

test("plays each built-in mystery through its evidence, interview, timeline and verdict", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });
  for (const caseFile of cases) {
    await page.goto("/case/" + caseFile.id + "/evidence");
    await expect(
      page.getByRole("heading", { name: "Evidence review" }),
    ).toBeVisible();
    while (await page.getByRole("button", { name: /Examine item: sealed evidence/ }).count()) {
      await page.getByRole("button", { name: /Examine item: sealed evidence/ }).first().click();
    }

    await page.goto("/case/" + caseFile.id + "/interrogation");
    const people = [...new Set(caseFile.interviews.map((item) => item.person))];
    for (const person of people) {
      await page.getByRole("button", { name: new RegExp(person) }).click();
      await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
      await page.getByRole("button", { name: /Ask question/ }).click();
      await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(0);
      await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
      await page.getByRole("button", { name: "Present evidence" }).click();
      await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
      await page.getByRole("button", { name: /Ask question/ }).click();
      if (person === caseFile.solution)
        await expect(page.getByText(/RECORD CONTRADICTION/)).toBeVisible();
    }
    await page
      .getByRole("button", { name: new RegExp(caseFile.solution) })
      .click();
    await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e4");
    await page.getByRole("button", { name: "Present evidence" }).click();
    await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
    await page.getByRole("button", { name: /Ask question/ }).click();

    await page.goto("/case/" + caseFile.id + "/board");
    await page.getByText("Accessible network and entity controls").click();
    await page
      .getByRole("button", {
        name: new RegExp("Inspect " + caseFile.solution),
      })
      .click();
    await expect(page.getByText("ENTITY DOSSIER")).toBeVisible();

    await page.goto("/case/" + caseFile.id + "/matrix");
    await page
      .locator(".matrix tbody tr")
      .first()
      .locator("td button")
      .first()
      .click();
    await expect(
      page.getByText(/Selected entities are highlighted/),
    ).toBeVisible();

    await page.goto("/case/" + caseFile.id + "/timeline");
    const order = [...caseFile.events.map((event) => event.id).reverse()];
    for (let target = 0; target < caseFile.events.length; target++) {
      const event = caseFile.events[target];
      let current = order.indexOf(event.id);
      while (current > target) {
        await page
          .locator(".time-row")
          .filter({ hasText: event.title })
          .getByRole("button", { name: "Move " + event.title + " earlier" })
          .click();
        [order[current - 1], order[current]] = [
          order[current],
          order[current - 1],
        ];
        current--;
      }
    }

    await page.goto("/case/" + caseFile.id + "/verdict");
    await page
      .getByLabel("RESPONSIBLE CHARACTER")
      .selectOption({ label: caseFile.solution });
    for (const evidenceId of caseFile.solutionEvidence) {
      const evidenceName = caseFile.entities.find(
        (entity) => entity.id === evidenceId,
      )?.name;
      if (evidenceName) await page.getByLabel(new RegExp(evidenceName)).check();
    }
    const answer = evaluateChallenge(
      caseFile.mathChallenge!,
      caseFile.entities.map((entity) => entity.id),
      caseFile.links,
      caseFile.directed,
    );
    await page.getByLabel("Mathematical challenge answer").fill(answer);
    await page.getByRole("button", { name: /Submit verdict/ }).click();
    await expect(page.getByText(/100\s*\/\s*100/)).toBeVisible();
    await expect(page.getByText(/CANONICAL SOLUTION MATCH/)).toBeVisible();
    await page.goto("/case/" + caseFile.id + "/interrogation");
    await page
      .getByRole("button", { name: new RegExp(caseFile.solution) })
      .click();
    await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
    await page.getByRole("button", { name: /Ask question/ }).click();
    await expect(
      page.getByRole("heading", {
        name: /does that result by itself prove|is shortest path enough|what does direction tell you|does rank identify|can that statistic establish/i,
      }),
    ).toBeVisible();
  }
  expect(runtimeErrors).toEqual([]);
});
