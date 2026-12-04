import { expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";

test("each mystery has an independent witness route to its gated clue", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  for (const caseFile of cases) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const witness = caseFile.entities.find((entity) => entity.type === "Witness")!;
    const routeQuestion = caseFile.interviews.find((question) =>
      question.id?.startsWith(`route-${caseFile.id}-`),
    )!;
    const recoveredClue = caseFile.entities.find((entity) => entity.id === "e3")!;

    await page.goto(`/case/${caseFile.id}/evidence`);
    await page
      .locator(".evidence-card")
      .nth(1)
      .getByRole("button", { name: /Examine item: sealed evidence/ })
      .click();
    await expect(
      page.locator(".evidence-card").filter({ hasText: "Sealed evidence 03" }),
    ).toContainText("Examine earlier records to unlock this follow-up clue.");
    await expect(page.getByRole("heading", { name: recoveredClue.name })).toHaveCount(0);

    await page.goto(`/case/${caseFile.id}/interrogation`);
    await page.getByRole("button", { name: new RegExp(witness.name) }).click();
    await page.getByRole("button", { name: /Ask question/ }).click();
    await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e2");
    await page.getByRole("button", { name: "Present evidence" }).click();
    await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
    await expect(page.getByText(routeQuestion.question)).toBeVisible();
    await page.getByRole("button", { name: /Ask question/ }).click();

    await page.goto(`/case/${caseFile.id}/evidence`);
    await expect(
      page.locator(".evidence-card").filter({ hasText: recoveredClue.name }),
    ).toContainText("Examined");
    await context.close();
  }
});

test("unrelated presented evidence does not unlock a subject-specific follow-up", async ({
  page,
}) => {
  await page.goto("/case/cipher/evidence");
  await page
    .locator(".evidence-card")
    .nth(0)
    .getByRole("button", { name: /Examine item: sealed evidence/ })
    .click();
  await expect(page.locator(".evidence-card").nth(0)).toContainText(
    "Badge access log",
  );
  await page
    .locator(".evidence-card")
    .nth(1)
    .getByRole("button", { name: /Examine item: sealed evidence/ })
    .click();
  await expect(page.locator(".evidence-card").nth(1)).toContainText(
    "Loading-court receipt",
  );

  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await page.getByRole("button", { name: /Ask question/ }).click();
  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e2");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(0);

  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
});

test("unexamined follow-up evidence stays out of the graph, matrix, and dialogue", async ({
  page,
}) => {
  const caseFile = cases.find((item) => item.id === "cipher")!;
  const hidden = caseFile.entities.find((entity) => entity.id === "e3")!;
  const opening = caseFile.interviews.find(
    (question) =>
      question.person === "Mara Venn" &&
      question.question.startsWith("Why was your badge used"),
  )!;
  const followUp = caseFile.interviews.find(
    (question) => question.id === "follow-cipher-mara",
  )!;

  await page.goto("/case/cipher/board");
  await expect(page.locator(".cy-accessible-network")).not.toContainText(hidden.name);

  await page.goto("/case/cipher/matrix");
  const adjacencyMatrix = page.getByRole("table", { name: /Adjacency matrix A\./ });
  await expect(adjacencyMatrix).not.toContainText(hidden.name);

  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await expect(page.locator(".interview-main")).not.toContainText(hidden.name);

  await page.goto("/case/cipher/evidence");
  await page.getByRole("button", { name: /Examine item: sealed evidence 01/ }).click();
  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await page.getByRole("button", { name: `Ask question: ${opening.question}` }).click();
  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await page
    .getByRole("button", { name: `Ask question: ${followUp.question}` })
    .click();

  await page.goto("/case/cipher/evidence");
  await expect(
    page.locator(".evidence-card").filter({ hasText: hidden.name }),
  ).toContainText("Examined");

  await page.goto("/case/cipher/board");
  await expect(page.locator(".cy-accessible-network")).toContainText(hidden.name);
  await page.goto("/case/cipher/matrix");
  await expect(page.locator(".matrix-key")).toContainText(hidden.name);
});

test("timeline filters show authored person and location only after supporting evidence", async ({
  page,
}) => {
  await page.goto("/case/cipher/timeline");
  await page.getByLabel("PERSON").selectOption("Mara Venn");
  await expect(page.locator(".time-row")).toHaveCount(0);

  await page.goto("/case/cipher/evidence");
  await page.getByRole("button", { name: /Examine item: sealed evidence 01/ }).click();
  await page.goto("/case/cipher/timeline");
  await page.getByLabel("PERSON").selectOption("Mara Venn");
  const filteredRows = page.locator(".time-row");
  await expect(filteredRows).toHaveCount(1);
  await expect(filteredRows.first()).toContainText("Archive entry");
  await expect(filteredRows.first()).toContainText("PERSON: Mara Venn");

  await page.getByLabel("LOCATION").selectOption("North Archive");
  await expect(filteredRows).toHaveCount(1);
  await expect(filteredRows.first()).toContainText("LOCATION: North Archive");

  await page.goto("/case/blackout/timeline");
  await expect(page.locator(".time-row.disputed")).toContainText("DISPUTED");
});
