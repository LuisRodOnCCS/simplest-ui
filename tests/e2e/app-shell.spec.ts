import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const styles = readFileSync(resolve(process.cwd(), "dist/styles.css"), "utf8");

const pageWith = (shell: string) => `<!doctype html>
<html lang="en">
<head><style>${styles}</style></head>
<body style="margin: 0">${shell}</body>
</html>`;

test("short mobile app shell keeps the bar at its content height", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.setContent(pageWith(`
    <div class="ui-app-shell">
      <div class="ui-app-shell__bar">Brand</div>
      <div class="ui-app-shell__content">
        <header class="ui-app-shell__header">Title</header>
        <main class="ui-app-shell__main">Short content</main>
      </div>
    </div>
  `));

  const bar = await page.locator(".ui-app-shell__bar").boundingBox();
  const header = await page.locator(".ui-app-shell__header").boundingBox();

  expect(bar?.height).toBeLessThan(80);
  expect(header?.y).toBeCloseTo((bar?.y ?? 0) + (bar?.height ?? 0), 0);
});

test("short mobile app shell with a sidebar keeps rows content-sized", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.setContent(pageWith(`
    <div class="ui-app-shell">
      <div class="ui-app-shell__bar">Brand</div>
      <aside class="ui-app-shell__sidebar">Navigation</aside>
      <div class="ui-app-shell__content">
        <header class="ui-app-shell__header">Title</header>
        <main class="ui-app-shell__main">Short content</main>
      </div>
    </div>
  `));

  const bar = await page.locator(".ui-app-shell__bar").boundingBox();
  const sidebar = await page.locator(".ui-app-shell__sidebar").boundingBox();
  const content = await page.locator(".ui-app-shell__content").boundingBox();

  expect(bar?.height).toBeLessThan(80);
  expect(sidebar?.height).toBeLessThan(120);
  expect(content?.y).toBeCloseTo((bar?.y ?? 0) + (bar?.height ?? 0) + (sidebar?.height ?? 0), 0);
});
