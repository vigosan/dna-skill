import { expect, test } from "@playwright/test";

test("serves the published profile at /@username", async ({ page }) => {
  await page.goto("/@vigosan");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vicent Gozalbes");
  await expect(page.getByTestId("archetype")).toContainText("The Indie Hacker");
});

test("says the helix is drawn from the DNA and that its human strand is still pending", async ({ page }) => {
  await page.goto("/@vigosan");
  await expect(page.getByTestId("helix")).toHaveAttribute("aria-label", /drawn from @vigosan's DNA/);
  await expect(page.getByTestId("helix-legend")).toHaveText("technical strand · human strand pending");
});

test("shows who published the profile, never a dna verification", async ({ page }) => {
  await page.goto("/@vigosan");
  await expect(page.getByTestId("publisher")).toHaveText("published by @vigosan");
  await expect(page.getByText(/verified by dna/i)).toHaveCount(0);
});

test("serves the same profile for any username casing", async ({ page }) => {
  await page.goto("/@VigoSan");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vicent Gozalbes");
});

test("says when a profile was edited since dna generated it", async ({ page }) => {
  await page.goto("/@edited-demo");
  await expect(page.getByTestId("edited-note")).toBeVisible();
  await page.goto("/@vigosan");
  await expect(page.getByTestId("edited-note")).toHaveCount(0);
});

test("explains why an invalid profile repo isn't shown", async ({ page }) => {
  await page.goto("/@broken-demo");
  await expect(page.getByTestId("invalid-profile")).toContainText("identity mismatch");
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("shows not-found, unindexed, for accounts without a published profile", async ({ page }) => {
  await page.goto("/@octocat");
  await expect(page.getByText(/could not be found/i)).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("downloads the skills as a zip", async ({ request }) => {
  const response = await request.get("/api/skills/vigosan");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/zip");
  expect((await response.body()).subarray(0, 2).toString()).toBe("PK");
});

test("previews a skill's SKILL.md on demand", async ({ page }) => {
  await page.goto("/@vigosan");
  const row = page.getByTestId("skill-vigosan-character");
  await row.getByTestId("toggle-preview").click();
  await expect(row.getByTestId("skill-preview")).toContainText("# Acting with @vigosan's principles");
});

test("the landing links to the profile", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("featured-profile-link").click();
  await expect(page).toHaveURL(/\/@vigosan$/);
});

for (const theme of ["dark", "light"] as const) {
  test(`captures the profile in ${theme}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/@vigosan");
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `test-results/screens/profile-${testInfo.project.name}-${theme}-full.png`, fullPage: true });
  });
}
