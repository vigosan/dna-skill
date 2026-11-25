import { expect, test } from "@playwright/test";

test("Reveal on the landing opens the analysis preview for that username", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("analyze-input").fill("github.com/octocat");
  await page.getByTestId("analyze-submit").click();
  await expect(page).toHaveURL(/\/analysis\/preview-octocat$/);
  await expect(page.getByTestId("preview-notice")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Reading @octocat");
});

test("walks through every stage and ends honestly", async ({ page }) => {
  await page.goto("/analysis/preview-octocat");
  await expect(page.getByTestId("analysis-done")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("stage").filter({ has: page.locator(":scope[data-status='done']") })).toHaveCount(6);
});

test("ends on the real DNA when the account has a published profile", async ({ page }) => {
  await page.goto("/analysis/preview-vigosan");
  await page.getByTestId("open-profile").click({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/@vigosan$/);
});

for (const [scenario, title] of [
  ["not-found", "We couldn't find @octocat"],
  ["empty", "@octocat has no public repositories yet"],
  ["rate-limited", "GitHub needs a breather"],
  ["insufficient-evidence", "Not enough to go on yet"],
  ["network", "Lost the connection"],
] as const) {
  test(`explains the ${scenario} failure in plain words`, async ({ page }) => {
    await page.goto(`/analysis/preview-octocat?scenario=${scenario}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title, { timeout: 15_000 });
    await expect(page.getByTestId("analysis-failure")).toBeVisible();
  });
}

test("shows not-found, unindexed, for job ids that aren't previews", async ({ page }) => {
  await page.goto("/analysis/job_123");
  await expect(page.getByText(/could not be found/i)).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

for (const theme of ["dark", "light"] as const) {
  test(`captures running and failed states in ${theme}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/analysis/preview-vigosan?scenario=insufficient-evidence");
    await page.waitForTimeout(3200);
    await page.screenshot({ path: `test-results/screens/analysis-${testInfo.project.name}-${theme}-running.png` });
    await expect(page.getByTestId("analysis-failure")).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `test-results/screens/analysis-${testInfo.project.name}-${theme}-failed.png` });
  });
}
