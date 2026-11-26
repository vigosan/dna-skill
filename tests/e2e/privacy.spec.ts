import { expect, test } from "@playwright/test";

test("the landing links to the privacy page, so trust is one click away before launch", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("footer-privacy").click();
  await expect(page).toHaveURL(/\/privacy$/);
});

test("every privacy guarantee links to the code that enforces it, so nobody has to take it on trust", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const guarantees = page.getByTestId("guarantee");
  expect(await guarantees.count()).toBeGreaterThanOrEqual(6);
  for (const guarantee of await guarantees.all()) {
    await expect(guarantee.getByTestId("guarantee-source")).toHaveAttribute("href", /^https:\/\/github\.com\/vigosan\/dna-skill\/blob\/main\//);
  }
});

test("the privacy page is honest about what isn't live yet", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByTestId("privacy-status")).toContainText("not live yet");
});

test("the footer links to the privacy page from everywhere", async ({ page }) => {
  await page.goto("/@vigosan");
  await expect(page.getByTestId("footer-privacy")).toHaveAttribute("href", "/privacy");
});

test("only describes the local command, since dna has no server-side door", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByTestId("privacy-status")).toContainText("npx dna-skill");
  await expect(page.locator("main")).not.toContainText(/ssh/i);
});
