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

    test("reveals the helix and never scrolls sideways", async ({ page }, testInfo) => {
      await page.goto("/");
      await expect(page.getByTestId("helix")).toHaveAttribute("data-ready", "");

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      await page.waitForTimeout(2200);
      await page.screenshot({ path: `test-results/screens/landing-${testInfo.project.name}-${theme}-fold.png` });
      await page.screenshot({
        path: `test-results/screens/landing-${testInfo.project.name}-${theme}-full.png`,
        fullPage: true,
      });

      const box = (await page.getByTestId("helix").boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.6);
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5, { steps: 12 });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `test-results/screens/landing-${testInfo.project.name}-${theme}-scatter.png` });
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

test("keeps the helix still for visitors who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.getByTestId("helix").locator("canvas");
  await expect(page.getByTestId("helix")).toHaveAttribute("data-ready", "");
  const first = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.waitForTimeout(400);
  expect(await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())).toBe(first);
});

test("re-spells the helix as the visitor types a username", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.getByTestId("helix").locator("canvas");
  await expect(page.getByTestId("helix")).toHaveAttribute("data-ready", "");
  const before = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.getByTestId("analyze-input").fill("octocat");
  await expect
    .poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL()))
    .not.toBe(before);
});
