import { expect, type Page } from '@playwright/test';

/** Hover every probe-able part in the visible drawing; each one shows in the pane, and the pane never moves or resizes. */
export async function expectPaneSteady(page: Page) {
  const parts = page.locator('svg.wide .pr');
  const n = await parts.count();
  expect(n).toBeGreaterThan(0);
  const pane = page.locator('[data-pane]');
  const before = (await pane.boundingBox())!;
  for (let i = 0; i < n; i++) {
    await parts.nth(i).hover();
    await expect(pane, `part ${i}`).toHaveAttribute('data-page', 'part');
    expect(await pane.boundingBox(), `part ${i} pane box`).toEqual(before);
    await page.mouse.move(2, 2);
  }
}
