import { expect, test, type Page } from "@playwright/test";

async function scrollThrough(page: Page) {
  for (const section of await page.locator("[data-reveal]").all()) {
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1800);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const theme of ["dark", "light"] as const) {
  test.describe(`landing in ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test("applies the theme before first paint so there is no flash", async ({ page }) => {
      const themes: string[] = [];
      await page.exposeFunction("recordTheme", (value: string) => themes.push(value));
      await page.addInitScript(() => {
        document.addEventListener("DOMContentLoaded", () => {
          (window as unknown as { recordTheme: (v: string) => void }).recordTheme(
            document.documentElement.dataset.theme ?? "",
          );
        });
      });
      await page.goto("/");
      expect(themes[0]).toBe(theme);
    });

    test("labels every fictional profile as an example and never scrolls sideways", async ({ page }, testInfo) => {
      await page.goto("/");
      await expect(page.getByTestId("example-badge").first()).toBeVisible();
      await expect(page.getByTestId("example-profile")).toContainText(/fictional/i);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      await page.waitForTimeout(1800);
      await page.screenshot({ path: `test-results/screens/landing-${testInfo.project.name}-${theme}-fold.png` });
      await scrollThrough(page);
      await page.screenshot({
        path: `test-results/screens/landing-${testInfo.project.name}-${theme}-full.png`,
        fullPage: true,
      });
    });
  });
}

test("remembers an explicit theme choice across reloads", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByTestId("theme-option-light").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("reveals sections as the reader scrolls to them", async ({ page }) => {
  await page.goto("/");
  const profile = page.getByTestId("example-profile");
  await expect(profile).toHaveCSS("opacity", "0");
  await profile.scrollIntoViewIfNeeded();
  await expect(profile).toHaveCSS("opacity", "1", { timeout: 3000 });
});

test("only fades the fingerprint for visitors who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const animation = await page.locator(".fp-ring").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).toBe("fade");
});
