import { expect, test } from "@playwright/test";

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
const viewports = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test("all nine route types avoid page-level horizontal overflow at target sizes", async ({
  page,
}) => {
  test.setTimeout(180_000);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("#root")).not.toBeEmpty();
      const dimensions = await page.evaluate(() => {
        const client = document.documentElement.clientWidth;
        return {
          client,
          scroll: document.documentElement.scrollWidth,
          offenders: Array.from(document.querySelectorAll("body *"))
            .map((element) => ({
              element,
              rect: element.getBoundingClientRect(),
            }))
            .filter(({ rect }) => rect.right > client + 1)
            .slice(0, 5)
            .map(({ element, rect }) => ({
              tag: element.tagName,
              className: (element as HTMLElement).className,
              text: (element as HTMLElement).innerText?.slice(0, 80),
              parentClass: (element.parentElement as HTMLElement | null)?.className,
              right: rect.right,
              width: rect.width,
            })),
        };
      });
      expect(
        dimensions.scroll,
        `${viewport.width}x${viewport.height} ${route}: ${JSON.stringify(dimensions)}`,
      ).toBeLessThanOrEqual(dimensions.client + 1);
    }
  }
});
