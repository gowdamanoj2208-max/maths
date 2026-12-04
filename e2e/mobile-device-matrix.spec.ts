import { devices, expect, test } from "@playwright/test";
import { cases } from "../src/data/cases";
import { evaluateChallenge } from "../src/engine/challenges";

const profiles = [
  "Pixel 7",
  "Pixel 7 landscape",
  "iPhone 13",
  "iPhone 13 landscape",
  "iPad (gen 7)",
  "iPad (gen 7) landscape",
] as const;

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

for (const profileName of profiles) {
  test(`${profileName} emulation supports route reflow and touch investigation tasks`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const { defaultBrowserType: _engine, ...profile } = devices[profileName];
    const context = await browser.newContext(profile);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    const runtimeErrors: string[] = [];
    page.on("pageerror", (error) => runtimeErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") runtimeErrors.push(message.text());
    });

    try {
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator("#root")).not.toBeEmpty();
        const dimensions = await page.evaluate(() => ({
          client: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
        }));
        expect(
          dimensions.scroll,
          `${profileName} ${route} has page-level horizontal overflow`,
        ).toBeLessThanOrEqual(dimensions.client + 1);
      }
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);

      await page.goto("/");
      await page.getByRole("link", { name: /Enter Investigation/i }).tap();
      await page.getByRole("button", { name: /Open file/i }).first().tap();
      await expect(page.getByRole("heading", { name: "The Vanishing Cipher" })).toBeVisible();

      const graph = page.getByRole("region", {
        name: "Interactive fictional investigation relationship graph",
      });
      await expect(graph).toBeVisible();
      await page.getByRole("button", { name: "Zoom +" }).tap();
      await page.locator(".cy-accessible-list summary").tap();
      await page.getByRole("button", { name: "Inspect Mara Venn" }).tap();
      await expect(page.locator(".entity-panel h3")).toHaveText("Mara Venn");

      if (profileName === "Pixel 7") {
        const beforePan = await graph.screenshot();
        const graphBox = await graph.boundingBox();
        expect(graphBox).not.toBeNull();
        const touchSession = await context.newCDPSession(page);
        const startX = graphBox!.x + graphBox!.width * 0.96;
        const startY = graphBox!.y + graphBox!.height * 0.94;
        await touchSession.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ id: 0, x: startX, y: startY }],
        });
        for (const offset of [12, 24, 36, 48]) {
          await touchSession.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{
              id: 0,
              x: startX - offset,
              y: startY - offset / 2,
            }],
          });
        }
        await touchSession.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await touchSession.detach();
        await expect
          .poll(async () => !(await graph.screenshot()).equals(beforePan), {
            timeout: 5_000,
          })
          .toBe(true);
      }

      const firstEvidence = page.getByRole("button", {
        name: /Examine item: sealed evidence 01/,
      });
      await page.goto("/case/cipher/evidence");
      await firstEvidence.tap();
      await expect(page.locator(".evidence-card").first()).toContainText("Badge access log");

      await page.goto("/case/cipher/matrix");
      const matrix = page.getByRole("region", { name: "Scrollable adjacency matrix" });
      await expect(matrix).toBeVisible();
      const matrixDimensions = await matrix.evaluate((element) => ({
        client: element.clientWidth,
        scroll: element.scrollWidth,
        left: element.scrollLeft,
      }));
      if (matrixDimensions.scroll > matrixDimensions.client) {
        const box = await matrix.boundingBox();
        expect(box).not.toBeNull();
        const session = await context.newCDPSession(page);
        const y = box!.y + box!.height / 2;
        await session.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ id: 0, x: box!.x + box!.width * 0.8, y }],
        });
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ id: 0, x: box!.x + box!.width * 0.5, y }],
        });
        await session.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await session.detach();
        expect(await matrix.evaluate((element) => element.scrollLeft)).toBeGreaterThan(
          matrixDimensions.left,
        );
      }
      await page.locator(".matrix tbody td button").first().tap();

      await page.goto("/case/cipher/timeline");
      const eventsBefore = await page.locator(".time-row h3").allTextContents();
      await page.getByRole("button", { name: /Move .* later/ }).first().tap();
      const eventsAfter = await page.locator(".time-row h3").allTextContents();
      expect(eventsAfter[0]).toBe(eventsBefore[1]);

      await page.goto("/case/cipher/interrogation");
      await page.getByRole("button", { name: /Mara Venn/ }).tap();
      await page.getByRole("button", { name: /Ask question/ }).first().tap();
      await page.getByLabel("PRESENT EXAMINED EVIDENCE").selectOption("e1");
      await page.getByRole("button", { name: "Present evidence" }).tap();
      await expect(page.getByRole("button", { name: /Ask question/ })).toHaveCount(1);
      await page.getByRole("button", { name: /Ask question/ }).first().tap();

      const caseFile = cases.find((item) => item.id === "cipher")!;
      const visibleEntities = caseFile.entities.filter(
        (entity) =>
          !["Evidence", "Document", "Object", "Message"].includes(entity.type) ||
          entity.id === "e1",
      );
      const visibleIds = new Set(visibleEntities.map((entity) => entity.id));
      const visibleLinks = caseFile.links.filter(
        (link) =>
          visibleIds.has(link.source) &&
          visibleIds.has(link.target) &&
          (!link.sourceEvidence?.length || link.sourceEvidence.every((id) => id === "e1")),
      );
      const answer = evaluateChallenge(
        caseFile.mathChallenge!,
        visibleEntities.map((entity) => entity.id),
        visibleLinks,
        caseFile.directed ?? false,
      );
      await page.goto("/case/cipher/verdict");
      await page.getByLabel("RESPONSIBLE CHARACTER").selectOption({ label: caseFile.solution });
      await page.getByLabel(/Badge access log/).tap();
      await page.getByLabel("Mathematical challenge answer").fill(answer);
      await page.getByRole("button", { name: /Submit verdict/ }).tap();
      await expect(page.getByText(/\d+\s*\/\s*100/)).toBeVisible();

      await page.goto("/case-builder");
      await page.getByRole("button", { name: "Add entity" }).tap();
      await expect(page.getByLabel("Entity name")).toHaveValue("New suspect");
      expect(runtimeErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
