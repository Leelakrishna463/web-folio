import { test, expect } from '@playwright/test';
import { expectPaneSteady } from './helpers';
import skills from '../../src/data/api/v1/skills.json' with { type: 'json' };

const chips = skills.modules.flatMap((m) => m.chips);

test('renders every fact from the API data', async ({ page }) => {
  await page.goto('/skills');
  await expect(page.locator('h1')).toHaveText('Skills');
  for (const s of skills.strongest) await expect(page.locator('.intro')).toContainText(s);
  for (const l of Object.values(skills.loadLegend)) await expect(page.locator('.intro')).toContainText(l);
  const fig = page.locator('svg[data-figure]:visible');
  for (const m of skills.modules) await expect(fig).toContainText(m.group.toUpperCase());
  for (const c of chips) await expect(fig).toContainText(c.name);
});

test('every skill is its own probe-able chip, lit by its level', async ({ page }) => {
  await page.goto('/skills');
  const fig = page.locator('svg[data-figure]:visible');
  await expect(fig.locator('.pr')).toHaveCount(19);
  await expect(fig.locator('.pr.l3')).toHaveCount(chips.filter((c) => c.load === 3).length);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('six bus lanes per stick run to the CPU', async ({ page }) => {
    await page.goto('/skills');
    await expect(page.locator('svg.wide .trace')).toHaveCount(24);
  });

  test('a skill without a level yet says [level] in the pane', async ({ page }) => {
    await page.goto('/skills');
    await page.locator('svg.wide [aria-label^="Flask,"]').hover();
    await expect(page.locator('[data-pane-part]')).toContainText('Flask');
    await expect(page.locator('[data-pane-part]')).toContainText('[level]');
  });

  test('every part shows in the pane, which never moves', async ({ page }) => {
    await page.goto('/skills');
    await page.locator('svg.wide').hover({ position: { x: 2, y: 2 } });
    await expectPaneSteady(page);
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('chip names fit inside their chips', async ({ page }) => {
    await page.goto('/skills');
    for (const g of await page.locator('svg.narrow .pr').all()) {
      const [chip, name] = await Promise.all([g.locator('rect.body').boundingBox(), g.locator('text.lt').boundingBox()]);
      expect(name!.width).toBeLessThanOrEqual(chip!.width);
    }
  });

  test('tapping a chip fills the panel with its level', async ({ page }) => {
    await page.goto('/skills');
    await page.locator('svg.narrow [aria-label^="Python,"]').tap();
    await expect(page.locator('[data-panel]')).toContainText('Expert');
  });
});
