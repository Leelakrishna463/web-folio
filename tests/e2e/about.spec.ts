import { test, expect } from '@playwright/test';
import { expectPaneSteady } from './helpers';
import profile from '../../src/data/api/v1/profile.json' with { type: 'json' };
import about from '../../src/data/api/v1/about.json' with { type: 'json' };

test('renders every fact from the API data', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('h1')).toHaveText(about.intro.heading);
  for (const s of [about.intro.lede, ...about.intro.points]) await expect(page.locator('.intro')).toContainText(s);
  const chip = page.locator('svg[data-figure]:visible');
  // the phone chip breaks long names onto lines (at spaces and " · "), so match the words in order
  const words = (l: string) => new RegExp(l.split(/\s+·\s+|\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*'));
  for (const p of about.pins) await expect(chip).toContainText(words(p.label));
  for (const p of about.pins) for (const l of p.lines) await expect(page.locator('ul.sr')).toContainText(l);
  for (const w of profile.role.toUpperCase().split(' ')) await expect(chip).toContainText(w);   // the narrow die stacks the words
});

test('one probe-able pin per fact', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('svg[data-figure]:visible .pr')).toHaveCount(about.pins.length);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('48 pins, sockets on the fact pins, ghosts of the rest of the board', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('svg.wide .sock')).toHaveCount(about.pins.length);
    await expect(page.locator('svg.wide .brd')).toHaveCount(4);
  });

  test('the tour opens the first fact pin by itself', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('svg.wide .pr.on')).toHaveCount(1, { timeout: 10000 });
  });

  test('every part shows in the pane, which never moves', async ({ page }) => {
    await page.goto('/about');
    await page.locator('svg.wide').hover({ position: { x: 5, y: 5 } });   // hold the tour
    await expectPaneSteady(page);
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('tapping a pin fills the panel', async ({ page }) => {
    await page.goto('/about');
    await page.locator('svg.narrow [data-key="engineer"]').tap();
    await expect(page.locator('[data-panel]')).toContainText('Software Engineer');
    await expect(page.locator('[data-panel]')).toContainText(about.pins.find((p) => p.id === 'engineer')!.lines[0]);
  });
});
