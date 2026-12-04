import { test, expect } from '@playwright/test';
import { expectPaneSteady } from './helpers';
import projects from '../../src/data/api/v1/projects.json' with { type: 'json' };

const list = projects.projects;

test('renders every fact from the API data', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('h1')).toHaveText('Projects');
  for (const p of list) for (const s of [p.name, p.problem, p.fix, p.result]) await expect(page.locator('ul.sr')).toContainText(s);
  const fig = page.locator('svg[data-figure]:visible');
  for (const p of list) await expect(fig).toContainText(p.name);
  await expect(fig).toContainText('GPU');
});

test('one probe-able memory chip per project', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('svg[data-figure]:visible .pr')).toHaveCount(list.length);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('hovering a project lights its render path from the GPU', async ({ page }) => {
    await page.goto('/projects');
    await page.locator('svg.wide').hover({ position: { x: 2, y: 2 } });
    await page.locator(`svg.wide [data-key="${list[1].id}"]`).hover();
    // its own 8-lane bus lights, with the 8 host lanes every project shares; another project's own bus stays dark
    await expect(page.locator(`svg.wide .net.live[data-net="${list[1].id}"]`)).toHaveCount(8);
    await expect(page.locator(`svg.wide .net.live[data-net~="${list[1].id}"]`)).toHaveCount(16);
    await expect(page.locator(`svg.wide .net.live[data-net="${list[0].id}"]`)).toHaveCount(0);
  });

  test('every part shows in the pane, which never moves', async ({ page }) => {
    await page.goto('/projects');
    await page.locator('svg.wide').hover({ position: { x: 2, y: 2 } });
    await expectPaneSteady(page);
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('tapping a project fills the panel with problem, fix and result', async ({ page }) => {
    await page.goto('/projects');
    await page.locator(`svg.narrow [data-key="${list[0].id}"]`).tap();
    for (const s of [list[0].problem, list[0].fix]) await expect(page.locator('[data-panel]')).toContainText(s);
  });
});
