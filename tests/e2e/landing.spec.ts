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

test("says dna isn't out yet and offers to follow it on GitHub, without promising anything that doesn't work", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("coming-soon")).toBeVisible();
  await expect(page.getByTestId("follow-github")).toHaveAttribute("href", "https://github.com/vigosan/dna-skill");
  await expect(page.getByTestId("commands-soon")).toBeVisible();
  await expect(page.getByTestId("command-preview")).toHaveCount(1);
  await expect(page.getByTestId("command")).toHaveText("npx dna-skill");
  await expect(page.locator("body")).not.toContainText("ssh");
  await expect(page.getByTestId("copy-command")).toHaveCount(0);
  await expect(page.getByTestId("featured-profile")).toHaveCount(0);
});

test("keeps the helix clear of the hero text, so its canvas never sits over a link or a command", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const helix = (await page.getByTestId("helix").boundingBox())!;
  for (const target of [page.getByTestId("follow-github"), page.getByTestId("command").first()]) {
    const box = (await target.boundingBox())!;
    expect(helix.x).toBeGreaterThanOrEqual(box.x + box.width);
  }
});

test("gives the helix more room than the headline column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const helix = (await page.getByTestId("helix").boundingBox())!;
  expect(helix.width).toBeGreaterThan(560);
  expect(helix.width / helix.height).toBeGreaterThan(1.2);
});

test("rains DNA bases across the whole page without getting in the way of anything you can click", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const rain = page.getByTestId("dna-rain");
  await expect(rain).toHaveAttribute("data-ready", "");
  const box = (await rain.boundingBox())!;
  expect(box.width).toBe(1440);
  expect(box.height).toBe(900);
  const button = (await page.getByTestId("follow-github").boundingBox())!;
  const hit = await page.evaluate(
    ({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-testid]")?.getAttribute("data-testid"),
    { x: button.x + button.width / 2, y: button.y + button.height / 2 },
  );
  expect(hit).toBe("follow-github");
});

test("doesn't rain for visitors who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("helix")).toHaveAttribute("data-ready", "");
  await expect(page.getByTestId("dna-rain")).toHaveCount(0);
});
