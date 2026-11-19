import { test, expect } from '@playwright/test';

const ROUTES = [
  ['/', 'Overview'],
  ['/experience', 'Experience'],
  ['/skills', 'Skills'],
  ['/about', 'About'],
  ['/projects', 'Projects'],
  ['/contact', 'Contact'],
] as const;

for (const [path, name] of ROUTES) {
  test(`shell renders ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const nav = page.getByRole('navigation', { name: 'Sections' });
    await expect(nav.getByRole('link')).toHaveCount(6);
    await expect(nav.locator('a[aria-current="page"]')).toHaveText(new RegExp(name));
    await expect(page.getByRole('link', { name: /Résumé/ }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('the sections run Overview, Experience, Skills, About, Projects, Contact', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('navigation', { name: 'Sections' }).getByRole('link');
  expect((await links.allTextContents()).map((t) => t.trim())).toEqual(ROUTES.map(([, name], i) => `${i + 1}${name}`));
  expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(ROUTES.map(([path]) => path));
});

test.describe('details pane: desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('the pane sits in the same place on every page with a standard heading (the Overview and Contact grow theirs), and every heading fits', async ({ page }) => {
    for (const size of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(size);
      let first: { x: number; y: number; width: number } | null = null;
      for (const [path] of ROUTES) {
        await page.goto(path);
        const b = (await page.locator('[data-pane]').boundingBox())!;
        if (path !== '/' && path !== '/contact') {
          first ??= b;
          expect([b.x, b.y, b.width], `${path} at ${size.width}`).toEqual([first.x, first.y, first.width]);
        }
        const h1 = page.locator('h1');
        const lh = await h1.evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
        const lines = path === '/' ? 2 : 1;
        expect((await h1.boundingBox())!.height, `${path} h1 on ${lines} line(s)`).toBeLessThan(lh * (lines + 0.5));
      }
    }
  });

  test('an intro taller than the pane scrolls inside it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/fixture');
    await expect(page.locator('[data-pane-intro]')).toHaveCSS('overflow-y', 'auto');
  });

  test('Contact: the address and Copy button sit above the pane, not in it', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('#addr')).toBeVisible();
    await expect(page.locator('[data-pane] #addr, [data-pane] [data-copy-btn]')).toHaveCount(0);
  });

  test('640–899 px with a mouse: the bottom panel, no pane frame', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto('/fixture');
    await expect(page.locator('[data-panel]')).toBeVisible();
    await expect(page.locator('[data-pane-dots]')).toBeHidden();
    await expect(page.locator('[data-pane]')).toHaveCSS('border-top-width', '0px');
  });
});

test.describe('details pane: phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('the intro reads in full, with no pane frame', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('[data-pane]')).toHaveCSS('border-top-width', '0px');
    await expect(page.locator('[data-pane-dots]')).toBeHidden();
    await expect(page.locator('[data-pane-part]')).toBeHidden();
    await expect(page.locator('.lede')).toBeVisible();
  });
});
