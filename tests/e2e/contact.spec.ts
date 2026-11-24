import { test, expect } from '@playwright/test';
import { expectPaneSteady } from './helpers';
import profile from '../../src/data/api/v1/profile.json' with { type: 'json' };

test('renders every fact from the API data', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.locator('h1')).toHaveText("Let's talk");
  for (const s of [profile.email, profile.status.text, profile.workMode, profile.replyTime]) await expect(page.locator('.intro')).toContainText(s);
  await expect(page.getByRole('link', { name: 'Email Lee' })).toHaveAttribute('href', `mailto:${profile.email}`);
  const fig = page.locator('svg[data-figure]:visible');
  // the controller draws the Gmail logo alone, and still names the address for screen readers
  await expect(fig).not.toContainText(profile.email);
  await expect(fig.locator('[data-key="ctrl"]')).toHaveAttribute('aria-label', new RegExp(profile.email));
  await expect(fig).toContainText('LINK UP · OPEN TO SENIOR BACKEND ROLES');
});

test('probe-able parts: ports, controller, PCIe and one chip per profile', async ({ page }) => {
  await page.goto('/contact');
  const fig = page.locator('svg[data-figure]:visible');
  for (const k of ['ports', 'ctrl', 'pcie', ...profile.links.map((_, i) => `link${i}`)]) await expect(fig.locator(`.pr[data-key="${k}"]`)).toHaveCount(1);
  for (const l of profile.links) await expect(fig.locator(`.pr[data-href="${l.url}"][data-blank]`)).toHaveCount(1);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('the Copy button and the controller both copy the address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Copy', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email);
    await page.evaluate(() => navigator.clipboard.writeText(''));
    await page.locator('svg.wide [data-key="ctrl"]').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email);
  });

  test('a double click on Copy still goes back to "Copy"', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    const btn = page.locator('[data-copy-btn]');
    await btn.dblclick();
    await expect(btn).toHaveText('Copied');
    await page.waitForTimeout(2500);
    await expect(btn).toHaveText('Copy');
  });

  test('Copy works while a part is up', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    await page.locator('svg.wide [data-key="ctrl"]').hover();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await page.locator('[data-copy-btn]').click();
    await expect(page.locator('[data-copy-btn]')).toHaveText('Copied');
  });

  test('link LEDs are green, activity LEDs blink', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('svg.wide .led.ok')).toHaveCount(4);
    await expect(page.locator('svg.wide .led.blink')).toHaveCount(4);
  });

  test('every part shows in the pane, which never moves', async ({ page }) => {
    await page.goto('/contact');
    await page.locator('svg.wide').hover({ position: { x: 2, y: 2 } });
    await expectPaneSteady(page);
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('tapping the controller fills the panel with the address', async ({ page }) => {
    await page.goto('/contact');
    await page.locator('svg.narrow [data-key="ctrl"]').tap();
    await expect(page.locator('[data-panel]')).toContainText(profile.email);
  });
});
