import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { cases } from "../src/data/cases";

test("graph controls, directions, hypotheses and export work", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 960 });

  const customCase = JSON.parse(JSON.stringify(cases[0]));
  customCase.id = "graph-controls-e2e";
  customCase.title = "Graph Controls E2E";
  customCase.directed = true;
  customCase.links = customCase.links.map((edge: (typeof cases)[0]["links"][number], i: number) => ({
    ...edge,
    sourceEvidence: [],
    directed: i === 0 ? false : true,
  }));
  customCase.links.push({
    id: "r14",
    source: "w1",
    target: "l2",
    type: "reported near",
    weight: 1,
    cost: 1,
    verified: false,
    directed: true,
    sourceEvidence: [],
  });

  await page.goto("/case-builder");
  await page.locator('input[type="file"]').setInputFiles({
    name: "graph-controls.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(customCase)),
  });
  await expect(page.getByText(/JSON imported and structurally valid/)).toBeVisible();
  await page.getByRole("button", { name: "Publish locally" }).click();
  await expect(page.getByText(/Case published to this browser’s archive/)).toBeVisible();

  await page.goto(`/case/${customCase.id}/board`);
  await page.evaluate((caseId) => {
    const saved = JSON.parse(localStorage.getItem("crimematrix-save") ?? "{}");
    saved.state ??= {};
    saved.state.discovered ??= {};
    saved.state.discovered[caseId] = ["e1", "e2", "e3", "e4"];
    saved.version = 4;
    localStorage.setItem("crimematrix-save", JSON.stringify(saved));
  }, customCase.id);
  await page.reload();
  const canvas = page.getByRole("region", {
    name: "Interactive fictional investigation relationship graph",
  });
  await expect(canvas).toBeVisible();

  const entityFilter = page.getByLabel("Filter entities by type");
  await entityFilter.selectOption("Suspect");
  await page.locator(".cy-accessible-list summary").click();
  await expect(page.getByRole("button", { name: "Inspect Mara Venn" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Inspect Archive entry" })).toHaveCount(0);
  await entityFilter.selectOption("All");

  const relationshipFilter = page.getByLabel("Filter relationships by type");
  await relationshipFilter.selectOption({ label: "credential used" });
  await expect(page.locator(".cy-accessible-network")).toContainText("credential used");
  await expect(page.locator(".cy-accessible-network")).not.toContainText("receipt holder");
  await relationshipFilter.selectOption("All");

  const search = page.getByLabel("Search investigation entities");
  await search.fill("Mara Venn");
  await expect(search).toHaveValue("Mara Venn");
  await search.clear();
  await page.locator(".cy-accessible-list summary").click();

  const layout = page.locator(".cy-toolbar label select");
  for (const value of ["cose", "circle", "grid", "breadthfirst", "concentric"]) {
    await layout.selectOption(value);
    await expect(layout).toHaveValue(value);
  }
  await page.getByRole("button", { name: "Zoom +" }).click();
  await page.getByRole("button", { name: "Zoom −" }).click();
  await page.getByRole("button", { name: "Fit" }).click();
  await page.getByRole("button", { name: "Reset layout" }).click();
  await layout.selectOption("grid");
  const canvasBox = await canvas.boundingBox();
  expect(canvasBox).not.toBeNull();
  const graphArea = canvasBox!;
  const beforePan = await canvas.screenshot();
  await page.mouse.move(graphArea.x + graphArea.width * 0.1, graphArea.y + graphArea.height * 0.13);
  await page.mouse.down();
  await page.mouse.move(graphArea.x + graphArea.width * 0.1 + 85, graphArea.y + graphArea.height * 0.13 + 55, { steps: 8 });
  await page.mouse.up();
  expect((await canvas.screenshot()).equals(beforePan)).toBe(false);
  const beforeWheel = await canvas.screenshot();
  await page.mouse.move(graphArea.x + graphArea.width * 0.5, graphArea.y + graphArea.height * 0.5);
  await page.mouse.wheel(0, -220);
  expect((await canvas.screenshot()).equals(beforeWheel)).toBe(false);
  await page.getByRole("button", { name: "Hide labels" }).click();
  await page.getByRole("button", { name: "Show labels" }).click();

  await page.getByRole("button", { name: "Fullscreen" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await page.getByRole("button", { name: "Fullscreen" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);

  const networkSummary = page.locator(".cy-accessible-list summary");
  await networkSummary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".cy-accessible-list")).toHaveAttribute("open", "");
  const mara = page.getByRole("button", { name: "Inspect Mara Venn" });
  await mara.focus();
  await page.keyboard.press("Enter");
  await expect(mara).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".entity-panel h3")).toHaveText("Mara Venn");

  const pin = page.getByRole("button", { name: "Pin Mara Venn" });
  await pin.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Release Mara Venn" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cy-foot [role=status]")).toHaveText("Node pinned in place.");
  const release = page.getByRole("button", { name: "Release Mara Venn" });
  await release.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Pin Mara Venn" })).toHaveAttribute("aria-pressed", "false");

  const hypothesisTarget = page.getByLabel("POSSIBLE CONNECTION TO");
  await hypothesisTarget.selectOption("e1");
  await page.getByRole("button", { name: "Draw hypothetical link" }).click();
  await expect(page.locator(".entity-panel")).toContainText("UNVERIFIED PLAYER THEORY");
  await expect(page.locator(".cy-accessible-network")).toContainText("player hypothesis");
  await expect(page.locator(".cy-accessible-network")).toContainText("Mara Venn and Badge access log");
  await expect(page.locator(".cy-accessible-network")).toContainText("Badge access log to North Archive");
  await expect(page.locator(".cy-accessible-network")).toContainText("disputed relationship");
  await page.locator(".cy-accessible-list summary").click();

  await page.getByLabel("FIND PATH TO").selectOption("e1");
  await page.getByRole("button", { name: /Find shortest path/ }).click();
  await expect(page.locator(".entity-panel [role=status]")).toContainText("Shortest path · 1 relationships");
  await page.getByRole("button", { name: /Find least-cost route/ }).click();
  await expect(page.locator(".entity-panel [role=status]")).toContainText("Least-cost route · 1 units");
  await page.getByRole("button", { name: /Highlight connected component/ }).click();
  await expect(page.locator(".entity-panel [role=status]")).toContainText("Connected component ·");
  await page.getByRole("button", { name: "Clear path" }).click();
  await expect(page.locator(".entity-panel [role=status]")).toHaveCount(0);

  const note = page.getByLabel("DETECTIVE NOTE");
  await note.fill("Compare the badge access with the trace on the case seal.");
  await expect(note).toHaveValue("Compare the badge access with the trace on the case seal.");

  await layout.selectOption("circle");
  await page.waitForTimeout(250);
  const graphScreenshot = await page.screenshot({ fullPage: true, animations: "disabled" });
  await testInfo.attach("graph-directions-and-styles.png", {
    body: graphScreenshot,
    contentType: "image/png",
  });
  await writeFile("docs/screenshots/graph-directions-and-styles.png", graphScreenshot);

  const graphDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  expect((await graphDownload).suggestedFilename()).toBe("crimematrix-investigation.png");
  const networkDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  expect((await networkDownload).suggestedFilename()).toBe(`${customCase.id}-network.json`);

  await page.getByRole("button", { name: "Remove Badge access log" }).click();
  await expect(page.locator(".entity-panel")).not.toContainText("UNVERIFIED PLAYER THEORY");
  await expect(page.locator(".cy-accessible-network")).toContainText("Mara Venn and Badge access log");
  await expect(runtimeErrors).toEqual([]);
});
