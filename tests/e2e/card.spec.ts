import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pngSize = (png: Buffer) => ({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) });

for (const [property, width, height] of [
  ["og:image", 1200, 630],
  ["twitter:image", 1200, 675],
] as const) {
  test(`announces a ${width}×${height} ${property} card for the profile`, async ({ page, request }, testInfo) => {
    await page.goto("/@vigosan");
    const attribute = property.startsWith("og") ? "property" : "name";
    const url = await page.locator(`meta[${attribute}="${property}"]`).first().getAttribute("content");
    expect(url).toBeTruthy();

    const response = await request.get(new URL(url!).pathname + new URL(url!).search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    const png = await response.body();
    expect(pngSize(png)).toEqual({ width, height });
    mkdirSync("test-results/screens", { recursive: true });
    writeFileSync(`test-results/screens/card-${property.replace(":", "-")}-${testInfo.project.name}.png`, png);
  });
}
