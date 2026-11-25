import { expect, test } from "@playwright/test";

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

    test("reveals the fingerprint, labels example output and never scrolls sideways", async ({ page }, testInfo) => {
      await page.goto("/");
      await expect(page.getByTestId("ascii-fingerprint")).toHaveAttribute("data-ready", "");
      await expect(page.getByText(/example output · fictional/i)).toBeVisible();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      await page.waitForTimeout(2200);
      await page.screenshot({ path: `test-results/screens/landing-${testInfo.project.name}-${theme}-fold.png` });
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

test("shows the final fingerprint without decoding for visitors who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const art = page.getByTestId("ascii-art");
  const first = await art.textContent();
  await page.waitForTimeout(300);
  expect(await art.textContent()).toBe(first);
});
