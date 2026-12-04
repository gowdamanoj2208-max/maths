import { expect, test } from "@playwright/test";

test("production preview serves root, nested case, and creator routes directly and on refresh", async ({
  page,
}) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });

  const rootResponse = await page.goto("/");
  expect(rootResponse?.status()).toBe(200);
  await expect(page).toHaveTitle("CrimeMatrix — Every connection is a clue");
  expect(await page.locator('link[rel="icon"]').getAttribute("href")).toBe(
    "/favicon.svg",
  );
  const faviconResponse = await page.request.get(
    new URL("/favicon.svg", page.url()).toString(),
  );
  expect(faviconResponse.status()).toBe(200);
  expect(faviconResponse.headers()["content-type"]).toContain("image/svg+xml");
  await expect(page.locator("#root")).not.toBeEmpty();
  await expect(page.getByRole("link", { name: /Enter Investigation/i })).toBeVisible();

  const nestedResponse = await page.goto("/case/cipher/board");
  expect(nestedResponse?.status()).toBe(200);
  await expect(
    page.getByRole("link", { name: "INVESTIGATION BOARD", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Vanishing Cipher" })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: "INVESTIGATION BOARD", exact: true }),
  ).toBeVisible();

  const creatorResponse = await page.goto("/case-builder");
  expect(creatorResponse?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Case creator" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Case creator" })).toBeVisible();

  expect(runtimeErrors).toEqual([]);
});
