import { expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";

test("creates a draft, imports and publishes a case, then playtests it separately", async ({
  page,
}) => {
  test.setTimeout(45_000);
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/case-builder");
  await expect(
    page.getByRole("heading", { name: "Case creator" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New case" }).click();
  await page.getByLabel("TITLE").fill("Editable E2E Draft");
  await page
    .getByLabel("BRIEFING")
    .fill("A fictional record went missing from a locked archive.");
  await page.getByRole("button", { name: "Add entity" }).click();
  await expect(page.getByLabel("Entity name")).toHaveValue("New suspect");
  await page.getByRole("button", { name: "Add event" }).click();
  await expect(page.getByLabel("Event title")).toHaveValue("New event");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(
    page.getByText(/Draft saved locally with validation items/),
  ).toBeVisible();
  await page.reload();
  await page
    .getByLabel("LOAD SAVED CASE OR DRAFT")
    .selectOption({ label: "Editable E2E Draft" });
  await expect(
    page.getByRole("textbox", { name: "TITLE", exact: true }),
  ).toHaveValue("Editable E2E Draft");

  const customCase = JSON.parse(JSON.stringify(cases[0]));
  customCase.id = "e2e-custom-case";
  customCase.title = "E2E Custom Cipher";
  customCase.directed = true;
  customCase.links[0].directed = false;
  customCase.links[1].directed = true;
  await page.locator('input[type="file"]').setInputFiles({
    name: "e2e-custom-case.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(customCase)),
  });
  await expect(
    page.getByRole("textbox", { name: "TITLE", exact: true }),
  ).toHaveValue("E2E Custom Cipher");
  await expect(
    page.getByLabel("Direction for relationship r1", { exact: true }),
  ).toHaveValue("undirected");
  await expect(
    page.getByLabel("Direction for relationship r2", { exact: true }),
  ).toHaveValue("directed");
  await expect(
    page.getByText(/JSON imported and structurally valid/),
  ).toBeVisible();
  await expect(
    page.getByLabel("Default to directed relationships"),
  ).toBeChecked();
  await expect(
    page.getByLabel("Direction for relationship r1", { exact: true }),
  ).toHaveValue("undirected");
  await expect(
    page.getByLabel("Direction for relationship r2", { exact: true }),
  ).toHaveValue("directed");
  const clarificationIndex = await page.locator(".creator-question").evaluateAll(
    (cards) =>
      cards.findIndex((card) =>
        Array.from(card.querySelectorAll("input")).some((input) =>
          (input as HTMLInputElement).value.includes(
            "What does the seal fiber add to that account?",
          ),
        ),
      ),
  );
  expect(clarificationIndex).toBeGreaterThanOrEqual(0);
  const clarification = page.locator(".creator-question").nth(clarificationIndex);
  await expect(
    clarification.getByLabel("Requires prior question IDs"),
  ).toHaveValue("follow-cipher-mara");
  await expect(
    clarification.getByLabel("Requires relationship IDs"),
  ).toHaveValue("r10");
  await page.getByRole("button", { name: "Publish locally" }).click();
  await expect(
    page.getByText(/Case published to this browser’s archive/),
  ).toBeVisible();
  await page.reload();
  await page
    .getByLabel("LOAD SAVED CASE OR DRAFT")
    .selectOption({ label: "E2E Custom Cipher" });
  await expect(
    page.getByRole("textbox", { name: "TITLE", exact: true }),
  ).toHaveValue("E2E Custom Cipher");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe(
    "e2e-custom-case.json",
  );

  await page.getByRole("button", { name: "Launch playtest" }).click();
  await expect(page).toHaveURL(/\/case\/playtest-e2e-custom-case\/board/);
  await expect(page.getByText("Author debug")).toBeVisible();
  await page.goto("/case/playtest-e2e-custom-case/evidence");
  await page.getByRole("button", { name: /Examine item: sealed evidence/ }).first().click();
  await page.goto("/case/e2e-custom-case/evidence");
  await expect(
    page.getByRole("button", { name: /Examine item: sealed evidence/ }).first(),
  ).toBeVisible();
  await page.goto("/case/playtest-e2e-custom-case/board");
  await page.getByRole("link", { name: "RETURN TO CREATOR" }).click();
  await expect(page.getByText(/Returned from isolated playtest/)).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
  expect(runtimeErrors).toEqual([]);
});

test("entity deletion explains dependent records and requires confirmation", async ({
  page,
}) => {
  await page.goto("/case-builder");
  const caseFile = JSON.parse(JSON.stringify(cases[0]));
  caseFile.id = "e2e-delete-dependencies";
  await page.locator('input[type="file"]').setInputFiles({
    name: "e2e-delete-dependencies.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(caseFile)),
  });

  let confirmation = "";
  page.once("dialog", async (dialog) => {
    confirmation = dialog.message();
    await dialog.dismiss();
  });
  await page.getByRole("button", { name: "Remove Mara Venn" }).click();
  expect(confirmation).toContain("Remove Mara Venn?");
  expect(confirmation).toContain("relationship(s)");
  await expect(page.getByLabel("Mara Venn description")).toBeVisible();

  page.once("dialog", async (dialog) => {
    confirmation = dialog.message();
    await dialog.accept();
  });
  await page.getByRole("button", { name: "Remove Mara Venn" }).click();
  await expect(page.getByLabel("Mara Venn description")).toHaveCount(0);
  await expect(
    page.getByText(/Entity removed after explicit confirmation/),
  ).toBeVisible();
  expect(confirmation).toContain("dependent interview branch(es)");
});

test("custom partial timelines accept a valid noncanonical event order", async ({
  page,
}) => {
  await page.goto("/case-builder");
  const caseFile = JSON.parse(JSON.stringify(cases[0]));
  caseFile.id = "e2e-partial-timeline";
  caseFile.title = "E2E Partial Timeline";
  caseFile.events = caseFile.events.map((event: Record<string, unknown>) => ({
    ...event,
    before: undefined,
    after: undefined,
    sourceEvidence: [],
    requiresEvidence: [],
  }));
  caseFile.events[0].before = [caseFile.events[2].id];
  await page.locator('input[type="file"]').setInputFiles({
    name: "e2e-partial-timeline.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(caseFile)),
  });
  await page.getByRole("button", { name: "Publish locally" }).click();
  await expect(page.getByText(/Case published to this browser’s archive/)).toBeVisible();

  await page.goto("/case/e2e-partial-timeline/timeline");
  const firstEvent = caseFile.events[0];
  for (let move = 0; move < caseFile.events.length - 1; move++) {
    await page
      .locator(".time-row")
      .filter({ hasText: firstEvent.title })
      .getByRole("button", { name: `Move ${firstEvent.title} earlier` })
      .click();
  }
  await expect(page.locator(".time-row h3").first()).toHaveText(firstEvent.title);
  await expect(page.getByText("Timeline constraints satisfied")).toBeVisible();

  await page.goto("/case/e2e-partial-timeline/verdict");
  await page
    .getByLabel("RESPONSIBLE CHARACTER")
    .selectOption({ label: caseFile.solution });
  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await expect(page.getByText(/50\s*\/\s*100/)).toBeVisible();
});
