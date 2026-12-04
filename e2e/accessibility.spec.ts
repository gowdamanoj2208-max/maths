import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { cases } from "../src/data/cases";

const routes = [
  "/",
  "/cases",
  "/case/cipher/board",
  "/case/cipher/evidence",
  "/case/cipher/matrix",
  "/case/cipher/timeline",
  "/case/cipher/interrogation",
  "/case/cipher/verdict",
  "/case-builder",
];

test("all page types and representative states pass the WCAG 2.2 AA axe scan", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  const findings = new Map<
    string,
    {
      id: string;
      impact: string | null;
      target: string[];
      summary: string;
      routes: string[];
    }
  >();
  const scanLabels: string[] = [];
  async function scan(label: string) {
    scanLabels.push(label);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const violation of results.violations)
      for (const node of violation.nodes) {
        const key = `${violation.id}|${node.target.join(",")}|${node.failureSummary}`,
          finding = findings.get(key) ?? {
            id: violation.id,
            impact: violation.impact,
            target: node.target,
            summary: node.failureSummary ?? "",
            routes: [],
          };
        if (!finding.routes.includes(label)) finding.routes.push(label);
        findings.set(key, finding);
      }
  }

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("#root")).not.toBeEmpty();
    await scan(route);
  }

  await page.goto("/case/cipher/board");
  await page.locator(".cy-accessible-list summary").click();
  await scan("board with accessible network expanded");

  await page.goto("/case/cipher/evidence");
  const examinedCount = page.locator(".section-heading [role=status]");
  await expect(examinedCount).toContainText("0 /");
  await page.getByRole("button", { name: /Examine item: sealed evidence 01/ }).click();
  await expect(examinedCount).toContainText("1 /");
  await scan("evidence examined");

  await page.goto("/case/cipher/matrix");
  await page.locator(".matrix tbody td button").first().click();
  await scan("matrix entry selected");

  await page.goto("/case/cipher/timeline");
  await page.getByRole("button", { name: /Move .* later/ }).first().click();
  await scan("timeline reordered");

  await page.goto("/case/cipher/interrogation");
  await page.getByRole("button", { name: /Mara Venn/ }).click();
  await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
  await page.getByRole("button", { name: "Present evidence" }).click();
  await page.getByRole("button", { name: /Ask question:/ }).first().click();
  await scan("interview response recorded");

  await page.goto("/case/cipher/verdict");
  await page.getByLabel("RESPONSIBLE CHARACTER").selectOption({ label: "Ilan Cross" });
  await page.getByRole("button", { name: /Submit verdict/ }).click();
  await scan("verdict feedback announced");

  await page.goto("/case-builder");
  await page.locator('input[type="file"]').setInputFiles({
    name: "accessible-case.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(cases[0])),
  });
  await expect(page.getByText(/JSON imported and structurally valid/)).toBeVisible();
  await scan("creator with imported case");

  const invalid = {
    id: "invalid-accessibility-case",
    title: "",
    difficulty: "Medium",
    focus: "",
    briefing: "",
    entities: [],
    links: [],
    events: [],
    interviews: [],
    solution: "",
    solutionEvidence: [],
    solutionExplanation: "",
    motive: "",
    mathChallenge: { kind: "component-count", question: "Count components." },
  };
  await page.locator('input[type="file"]').setInputFiles({
    name: "incomplete-case.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(invalid)),
  });
  await expect(page.getByRole("alert")).toContainText("VALIDATION FINDINGS");
  await scan("creator with validation errors");

  const summary = [...findings.values()];
  const report = {
    tool: "@axe-core/playwright 4.14.0",
    tags: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    routes,
    scannedStates: scanLabels,
    violationCount: summary.length,
    violations: summary,
  };
  await testInfo.attach("axe-accessibility-findings.json", {
    body: JSON.stringify(report, null, 2),
    contentType: "application/json",
  });
  await writeFile(
    "docs/verification/accessibility-audit.json",
    JSON.stringify(report, null, 2),
  );
  console.log(
    `Axe findings (${summary.length}):\n` +
      summary
        .map(
          (item) =>
            `${item.id} | ${item.routes.join(", ")} | ${item.target.join(", ")} | ${item.summary.split("\n")[1] ?? ""}`,
        )
        .join("\n"),
  );
  expect(summary.length).toBe(0);
});

test("reduced-motion preference suppresses nonessential animation and scrolling", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const motion = await page.evaluate(() => ({
    matches: matchMedia("(prefers-reduced-motion: reduce)").matches,
    animation: Number.parseFloat(getComputedStyle(document.body).animationDuration),
    transition: Number.parseFloat(getComputedStyle(document.body).transitionDuration),
    scroll: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  expect(motion.matches).toBe(true);
  expect(motion.animation).toBeLessThan(0.001);
  expect(motion.transition).toBeLessThan(0.001);
  expect(motion.scroll).toBe("auto");
});
