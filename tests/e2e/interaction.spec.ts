import { test, expect } from '@playwright/test';

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop pointer only');

  test('hover lights the part and only its own nets', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').hover();
    await expect(page.locator('svg.wide [data-key="alpha"]')).toHaveClass(/\bon\b/);
    await expect(page.locator('svg.wide .net[data-net~="alpha"]')).toHaveClass(/\blive\b/);
    await expect(page.locator('svg.wide .net[data-net~="beta"]')).not.toHaveClass(/\blive\b/);
  });

  test('hover shows the part in the pane; leaving brings the intro back', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="beta"]').hover();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await expect(page.locator('[data-pane-part]')).toContainText('BETA PART');
    await expect(page.locator('[data-pane-intro]')).toHaveCSS('opacity', '0');
    await expect(page.locator('[data-pane-intro]')).toHaveCSS('pointer-events', 'none');
    await page.mouse.move(2, 2);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
    await expect(page.locator('[data-pane-intro]')).toHaveCSS('opacity', '1');
  });

  test('moving straight from one part to the next never shows the intro', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').hover();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await page.evaluate(() => {
      const w = window as unknown as { __pages: (string | null)[] }, pane = document.querySelector('[data-pane]')!;
      w.__pages = [];
      new MutationObserver(() => w.__pages.push(pane.getAttribute('data-page'))).observe(pane, { attributes: true, attributeFilter: ['data-page'] });
    });
    const b = (await page.locator('svg.wide [data-key="beta"]').boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
    await expect(page.locator('[data-pane-part]')).toContainText('BETA PART');
    expect(await page.evaluate(() => (window as unknown as { __pages: string[] }).__pages)).not.toContain('intro');
  });

  test('rapid hovers end on the last part', async ({ page }) => {
    await page.goto('/fixture');
    for (const k of ['alpha', 'beta', 'gamma']) await page.locator(`svg.wide [data-key="${k}"]`).hover();
    await page.waitForTimeout(400);
    await expect(page.locator('[data-pane-part]')).toContainText('GAMMA LINK');
    await expect(page.locator('[data-pane-part]')).not.toContainText('BETA PART');
  });

  test('the pointer in the pane keeps the page up; leaving the pane brings the intro back', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="beta"]').hover();
    await page.locator('[data-pane]').hover();
    await page.waitForTimeout(500);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await expect(page.locator('svg.wide [data-key="beta"]')).toHaveClass(/\bon\b/);
    await page.mouse.move(page.viewportSize()!.width - 2, 2);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
  });

  test('Escape and tabbing into the intro both bring the intro back', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').focus();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
    await page.locator('svg.wide [data-key="alpha"]').focus();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await page.getByRole('link', { name: 'Fixture action' }).focus();
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
  });

  test('one square per page, the current one filled', async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('[data-pane-dots] i')).toHaveCount(4);
    await page.locator('svg.wide [data-key="beta"]').hover();
    await expect(page.locator('[data-pane-dots] i.on')).toHaveCount(1);
    await expect(page.locator('[data-pane-dots] i').nth(2)).toHaveClass(/\bon\b/);
  });

  test('keyboard: ArrowRight moves focus to the next part, Escape clears', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('svg.wide [data-key="beta"]')).toBeFocused();
    await expect(page.locator('svg.wide [data-key="beta"]')).toHaveClass(/\bon\b/);
    await page.keyboard.press('Escape');
    await expect(page.locator('svg.wide .pr.on')).toHaveCount(0);
  });

  test('the cycle starts on the intro, then shows the first part', async ({ page }) => {
    await page.goto('/fixture');
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
    await expect(page.locator('svg.wide .pr.on')).toHaveCount(0);
    await expect(page.locator('svg.wide [data-key="alpha"]')).toHaveClass(/\bon\b/, { timeout: 10000 });
    await expect(page.locator('[data-pane-part]')).toContainText('ALPHA PART');
  });

  test('hovering the figure holds the cycle', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide').hover({ position: { x: 5, y: 5 } });
    await page.waitForTimeout(10000);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
  });

  test('a clicked part stays up after the mouse leaves', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(7000);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'part');
    await expect(page.locator('[data-pane-part]')).toContainText('ALPHA PART');
  });

  test('a clicked part holds the pane while the mouse crosses other parts', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="alpha"]').click();
    await page.locator('svg.wide [data-key="beta"]').hover();   // passing over a part on the way to the pane
    await expect(page.locator('svg.wide [data-key="beta"]')).not.toHaveClass(/\bon\b/);
    await expect(page.locator('[data-pane-part]')).toContainText('ALPHA PART');
    await page.locator('[data-pane]').hover();
    await expect(page.locator('[data-pane-part]')).toContainText('ALPHA PART');
  });

  test('the cycle never replaces a clicked part', async ({ page }) => {
    await page.clock.install();
    await page.goto('/fixture');
    await page.locator('svg.wide [data-key="beta"]').click();
    await page.locator('[data-pane-part]').click();   // a click in the pane to read it takes focus off the part
    await page.mouse.move(2, 2);
    for (let s = 0; s < 20; s++) {   // past the hand-back (6 s) and several cycle steps, checked every second
      await page.clock.runFor(1000);
      await expect(page.locator('svg.wide .pr.on')).toHaveCount(1);
      await expect(page.locator('svg.wide [data-key="beta"]')).toHaveClass(/\bon\b/);
      await expect(page.locator('[data-pane-part]')).toContainText('BETA PART');
    }
  });

  test('screen readers hear a part on focus, not on every hover or tour step', async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('svg.wide .pr.on')).toHaveCount(1, { timeout: 10000 });
    await page.locator('svg.wide [data-key="beta"]').hover();
    await expect(page.locator('svg.wide [data-key="beta"]')).toHaveClass(/\bon\b/);
    await expect(page.locator('[data-live]')).toHaveText('');
    await page.locator('svg.wide [data-key="alpha"]').focus();
    await expect(page.locator('[data-live]')).toContainText('ALPHA PART');
  });

  test('a finger tap on a touch laptop shows a link part before following it', async ({ page }) => {
    await page.goto('/fixture');
    const gamma = page.locator('svg.wide [data-key="gamma"]');
    await gamma.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true });
    await gamma.dispatchEvent('click');
    await expect(gamma).toHaveClass(/\bon\b/);
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/fixture$/);
  });

  test('no detail panel on desktop', async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('[data-panel]')).toBeHidden();
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch only');

  test('tap on coarse pointer fills panel', async ({ page }) => {
    await page.goto('/fixture');
    const panel = page.locator('[data-panel]');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Tap a part to read it');
    await page.locator('svg.narrow [data-key="beta"]').tap();
    await expect(panel).toContainText('BETA PART');
    await expect(panel).toContainText('Second line about beta.');
  });

  test('nothing opens by itself', async ({ page }) => {
    await page.goto('/fixture');
    await page.waitForTimeout(5000);
    await expect(page.locator('.pr.on')).toHaveCount(0);
    await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
  });

  test('a tap is announced once: the panel is not a live region', async ({ page }) => {
    await page.goto('/fixture');
    await expect(page.locator('[data-panel]')).not.toHaveAttribute('aria-live', /.+/);
    await page.locator('svg.narrow [data-key="beta"]').tap();
    await expect(page.locator('[data-live]')).toContainText('BETA PART');
  });

  test('a link part needs a second tap to follow', async ({ page }) => {
    await page.goto('/fixture');
    await page.locator('svg.narrow [data-key="gamma"]').tap();
    await expect(page).toHaveURL(/\/fixture$/);
    await expect(page.locator('[data-panel]')).toContainText('GAMMA LINK');
    await page.locator('svg.narrow [data-key="gamma"]').tap();
    await expect(page).toHaveURL(/\/about$/);
  });
});

test('page transitions leave one panel listener, not one per page', async ({ page }) => {
  await page.addInitScript(() => {
    const seen: (AbortSignal | undefined)[] = ((window as unknown as { __probe: unknown[] }).__probe = []) as never;
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: EventListenerOrEventListenerObject | null, opts?: boolean | AddEventListenerOptions) {
      if (type === 'probe' && this === document) seen.push(typeof opts === 'object' ? opts.signal : undefined);
      return add.call(this, type, fn, opts);
    };
  });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Sections' });
  for (const [name, url] of [[/About/, /\/about$/], [/Skills/, /\/skills$/], [/Contact/, /\/contact$/]] as const) {
    await nav.getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
  }
  await expect.poll(async () => (await page.evaluate(() => (window as unknown as { __probe: unknown[] }).__probe.length))).toBe(4);
  expect(await page.evaluate(() => (window as unknown as { __probe: (AbortSignal | undefined)[] }).__probe.filter((s) => !s || !s.aborted).length)).toBe(1);
});

test('navigating mid-cycle leaves one cycle, starting on the new intro', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  test.setTimeout(45000);
  await page.goto('/about');
  await expect(page.locator('svg.wide .pr.on')).toHaveCount(1, { timeout: 10000 });
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: /Skills/ }).click();
  await expect(page).toHaveURL(/\/skills$/);
  await expect(page.locator('[data-pane]')).toHaveAttribute('data-page', 'intro');
  await expect(page.locator('svg.wide .pr.on')).toHaveCount(1, { timeout: 10000 });
  await expect(page.locator('svg.wide .pr.on')).toHaveAttribute('data-key', 'c00');
  await page.waitForTimeout(3600);
  await expect(page.locator('svg.wide .pr.on')).toHaveCount(1);
  await expect(page.locator('svg.wide .pr.on')).toHaveAttribute('data-key', 'c01');
});

test('no popup card on any page', async ({ page }) => {
  for (const path of ['/', '/about', '/skills', '/experience', '/projects', '/contact', '/fixture']) {
    await page.goto(path);
    await page.locator('svg[data-figure]:visible .pr').first().hover();
    await page.waitForTimeout(300);
    await expect(page.locator('.card'), path).toHaveCount(0);
    await expect(page.locator('svg .cord'), path).toHaveCount(0);
  }
});

test('reduced motion: nothing animates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fixture');
  await page.waitForTimeout(3500);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});
