# Details Pane Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every desktop popup card with a details pane: the left column, whose resting page is the page's
intro and which swaps to a part's details on hover, focus or an automatic cycle.

**Architecture:** `Intro.astro` renders a fixed top block (heading, role, an optional `fixed` slot) and a pane frame
holding two stacked pages: the intro (lede + slot) and a part page filled from the existing `<template data-detail>`.
A new `src/scripts/pane.ts` follows the `probe` events the popup card used to follow; `src/scripts/tour.ts` becomes
`src/scripts/cycle.ts`, which steps intro → each part → intro through `probe.show(key, 'tour')`. The popup card,
its cord and its router are deleted.

**Tech Stack:** Astro 5, vanilla TypeScript, plain CSS tokens, Vitest (+ `astro/container`), Playwright.

**Spec:** `docs/superpowers/specs/2026-10-31-details-pane-design.md`

## Global Constraints

- Pane mode only at `(min-width: 900px) and (pointer: fine)`. The phone panel's query becomes `(max-width: 899px), (pointer: coarse)`.
- Phones / below 900 px: the intro renders in full as today, no pane frame, no squares, no part page.
- Timings: hover-end grace **150 ms**; cycle intro hold **8000 ms**; part hold **3600 ms**; resume **6000 ms** after the reader leaves.
- Crossfade: opacity only, **250 ms** ease-out; instant under `prefers-reduced-motion`. No cycle under reduced motion, on touch, or below 900 px.
- Hidden pages: `opacity: 0` + `pointer-events: none`. Never `display: none`, `hidden` or `inert` on the intro page. The part page container is always `aria-hidden="true"`.
- The live region's rules don't change (announce on focus / tap / key only).
- One column width token on every page; the `h1` / role block is the same height on every page.
- Budgets still hold (`tests/e2e/quality.spec.ts`): JS ≤ 15 KB gz, CSS ≤ 14 KB gz, CLS ≤ 0.02.
- Colours, type and borders come from `src/styles/tokens.css` only. No new colours.
- `probe.ts`'s rules stay as they are. The only addition is a read-only `pinned` getter.

## Review Focus

1. Real content taller than the pane at 1280×720 (long project write-ups, the Overview intro) → that page scrolls inside the pane, nothing clipped. *(test in Task 1)*
2. Rapid hovers across several parts during a crossfade → the pane ends on the last part hovered, never stuck on an earlier one or on the intro. *(test in Task 2)*
3. Contact: clicking Copy while a part's page is up → it copies ("Copied"), because the address and button are outside the pane. *(test in Task 2)*
4. A clicked (pinned) part, then the mouse leaves the drawing → the pane stays on that part, and the cycle doesn't overwrite it after 6 s. *(test in Task 3)*
5. Navigating to another page mid-cycle → the old page's timers stop; the new page starts on its intro with exactly one cycle. *(test in Task 3)*

---

### Task 1: The pane layout (left column on every page)

The pane frame and the fixed column, with the intro as its only page. Popups still work at the end of this task; Task 2 removes them.

**Files:**
- Modify: `src/components/layout/Intro.astro`
- Modify: `src/components/layout/Stage.astro` (drop `introWidth` / `--intro-w`)
- Modify: `src/styles/tokens.css` (add `--col-w`, `--top-h`)
- Modify: `src/styles/base.css:37-56` (stage grid, intro column)
- Modify: `src/styles/detail.css` (pane frame and pages)
- Modify: `src/pages/index.astro:72,133` (drop `introWidth="27rem"` and the `.intro .role { max-width: 26ch }` rule)
- Modify: `src/pages/contact.astro:37-40` (move `.mail` into `slot="fixed"`)
- Modify: `tests/fixtures/fixture.astro` (add a link to the intro: `<a class="btn" href="#fixture-action">Fixture action</a>`)
- Test: `tests/unit/components.test.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces (markup that Task 2's `pane.ts` and every e2e test rely on):
  ```html
  <section class="intro" aria-labelledby="page-heading">
    <div class="intro-top">  h1#page-heading, p.role?, <slot name="fixed"/>  </div>
    <div class="pane" data-pane data-page="intro">
      <div class="pg pg-intro on" data-pane-intro>  p.lede?, <slot/>  </div>
      <div class="pg pg-part" data-pane-part aria-hidden="true"></div>
      <div class="dots" data-pane-dots aria-hidden="true"></div>
    </div>
  </section>
  ```
  `data-page` is `"intro"` or `"part"`. The page shown has class `on`.
- Produces tokens: `--col-w` (the column width), `--top-h` (height of `.intro-top` in pane mode).

- [ ] **Step 1: Write the failing unit test** in `tests/unit/components.test.ts`

```ts
describe('Intro', () => {
  it('puts heading and role above the pane, and the lede and slot in its intro page', async () => {
    const html = await c.renderToString(Intro, { props: { heading: 'H', role: 'R', lede: 'L' }, slots: { default: '<p>S</p>', fixed: '<p>F</p>' } });
    const top = html.slice(html.indexOf('intro-top'), html.indexOf('data-pane'));
    expect(top).toContain('>H</h1>'); expect(top).toContain('>R</p>'); expect(top).toContain('<p>F</p>');
    const intro = html.slice(html.indexOf('data-pane-intro'), html.indexOf('data-pane-part'));
    expect(intro).toContain('>L</p>'); expect(intro).toContain('<p>S</p>');
    expect(html).toMatch(/data-pane-part[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-pane-part/);
    expect(html).toContain('data-page="intro"');
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/components.test.ts -t Intro`
Expected: FAIL (no `intro-top` / `data-pane` in the output).

- [ ] **Step 3: Rebuild `Intro.astro` to the markup above**

Props stay `{ heading: string; role?: string; lede?: string }`.

- [ ] **Step 4: Run it to see it pass**

Run: `npx vitest run tests/unit/components.test.ts -t Intro`
Expected: PASS

- [ ] **Step 5: Write the failing e2e layout tests** in `tests/e2e/shell.spec.ts` (desktop project only; skip when `isMobile`)

```ts
const ROUTES = ['/', '/about', '/skills', '/experience', '/projects', '/contact'];
test('the pane sits in the same place on every page, and every heading fits on one line', async ({ page }) => {
  for (const size of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size);
    let first: { x: number; y: number; width: number } | null = null;
    for (const path of ROUTES) {
      await page.goto(path);
      const b = (await page.locator('[data-pane]').boundingBox())!;
      first ??= b;
      expect([b.x, b.y, b.width], `${path} at ${size.width}`).toEqual([first.x, first.y, first.width]);
      const h1 = page.locator('h1');
      const lh = await h1.evaluate((e) => parseFloat(getComputedStyle(e).lineHeight));
      expect((await h1.boundingBox())!.height, `${path} h1 on one line`).toBeLessThan(lh * 1.5);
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
```

And in the `phone` project: the pane has no frame (`border-top-width` `0px`), `[data-pane-dots]` and `[data-pane-part]` are hidden, the lede is visible.

- [ ] **Step 6: Run them to see them fail**

Run: `npx playwright test tests/e2e/shell.spec.ts`
Expected: FAIL (no `[data-pane]`; column widths differ between pages).

- [ ] **Step 7: Style the layout**

- `tokens.css`: `--col-w` and `--top-h`. Choose `--col-w` so "Experience" at the largest `h1` size (76 px) fits on one line; `--top-h` fits the `h1` plus two role lines (or Contact's `.mail`).
- `base.css` at `(min-width: 900px)`: `.stage` columns `var(--col-w) minmax(0, 1fr)`, `align-items: stretch`. In pane mode, `.intro` is a full-height flex column with `max-width: none`, `padding-bottom: 0`, and `.intro-top { height: var(--top-h) }`.
- `detail.css`, pane mode (`(min-width: 900px) and (pointer: fine)`):
  - `.pane { position: relative; flex: 1; min-height: 0 }` with a `1.5px` `var(--rule)` border on `var(--paper)`.
  - `.pg { position: absolute; inset: 0; overflow-y: auto; opacity: 0; pointer-events: none; transition: opacity .25s ease-out }`, and `.pg.on { opacity: 1; pointer-events: auto }`.
  - `.pg-intro` gets inner padding. The lede's top margin is 0 when it is the first child.
  - `.pg-part .dt-hd` runs to the pane's edges; set larger to suit the column: title ~19 px, body ~18 px, small labels ~13 px.
  - `.dots` bottom-left: squares of 7 px, a `1px var(--ink-2)` border, filled `var(--ink)` when `.on`.
- Outside pane mode: `.pane` has no border or background and is static; `.pg-intro` is static and visible; `.pg-part` and `.dots` are `display: none`. Margins match today's intro.
- Reduced motion: `.pg { transition: none }`.
- `detail.css` panel query becomes `(max-width: 899px), (pointer: coarse)`. Update the matching `active()` query in `src/scripts/panel.ts:11`.
- Contact: wrap `.mail` in `<Fragment slot="fixed">`.
- Overview: drop `introWidth` and the role `max-width` rule.
- Stage: drop the prop.

- [ ] **Step 8: Run the layout tests and the existing suite**

Run: `npx playwright test tests/e2e/shell.spec.ts tests/e2e/quality.spec.ts && npm test && npx astro check`
Expected: PASS (CLS still ≤ 0.02; no-JS facts still readable).

- [ ] **Step 9: Visual check of the drawings at the new width**

Run `npm run build && npm run preview`. Screenshot every route at 1280×720 and 1440×900 with Playwright into the scratchpad, and look at each one.
Expected: every part's lettering reads, nothing in the drawing clips, and the pane's top edge lines up across pages. If lettering is too small, narrow `--col-w` (keeping "Experience" on one line) and re-run Step 8.

- [ ] **Step 10: Commit**

```bash
git add src/components/layout src/styles src/pages/index.astro src/pages/contact.astro src/scripts/panel.ts tests
git commit -m "feat(pane): one fixed left column with the intro as the pane's first page"
```

---

### Task 2: The pane follows the probe; popups removed

**Files:**
- Create: `src/scripts/pane.ts`
- Modify: `src/scripts/probe.ts` (add `pinned` getter to `Probe`)
- Modify: `src/scripts/figure.ts` (wide svg: `initPane` instead of `initCard`)
- Delete: `src/scripts/card.ts`, `src/lib/geom/place.ts`, `tests/unit/place.test.ts`
- Modify: `src/styles/detail.css` (remove `.card`, `svg .cord`, `.card` in the reduced-motion block; keep `svg .ext`)
- Modify: `src/components/svg/Figure.astro` (remove `cardWidth` / `data-card-w`), `src/pages/projects.astro:58` (drop `cardWidth={230}`)
- Modify: `src/pages/about.astro:73-77` (delete the pintag-fade `<style>` block)
- Modify: comments in `src/components/layout/Details.astro`, `src/scripts/detail.ts`, `src/lib/detail.ts`, `tests/fixtures/fixture.astro` that mention the popup card
- Modify: `CLAUDE.md`:
  - *Repo layout*: the `geom/` row loses "popup placement router"; the `scripts/` row lists `pane` in place of `card`.
  - *Visual language*: the **Popups** line becomes "**Details pane:** the left column; its resting page is the page's intro; hovering, focusing or the cycle swaps it to the part's details in place."
  - *Phone*: "no popups" becomes "no pane".
- Modify: `tests/e2e/helpers.ts`, `tests/e2e/interaction.spec.ts`, and the "popup cards…" tests in `about`, `contact`, `experience`, `overview`, `projects`, `skills` specs

**Interfaces:**
- Consumes: Task 1's markup (`[data-pane]`, `[data-pane-intro]`, `[data-pane-part]`, `[data-pane-dots]`, `data-page`).
- Consumes: `detailFor(key: string): DocumentFragment | null` from `src/scripts/detail.ts`.
- Produces: in `probe.ts`, `interface Probe { show(key: string | null, source: Source): void; readonly svg: SVGSVGElement; readonly pinned: string | null }`.
- Produces: `initPane(probe: Probe, keys: string[], root?: ParentNode): () => void` in `src/scripts/pane.ts`. It returns a stop (an `AbortController` abort plus clearing the grace timer). It does nothing and returns a no-op outside pane mode, or when there is no `[data-pane]`.
- Produces: `export const PANE_MODE = '(min-width: 900px) and (pointer: fine)'` from `pane.ts` (Task 3 imports it).

- [ ] **Step 1: Replace the helper and write the failing interaction tests**

`tests/e2e/helpers.ts`: delete `expectCardsInViewport`. Add `expectPaneSteady(page)`:
- Hover every `svg.wide .pr`.
- After each hover, `[data-pane]` has `data-page="part"`, and its bounding box equals the box before the first hover.
- Between hovers, move to (2, 2).

Replace each page's "popup cards stay in the window" test with `expectPaneSteady` (keep the existing tour-holding `svg.wide` hover first). Delete the Projects "never cover another chip" half.

`tests/e2e/interaction.spec.ts`, desktop block. Replace the two card tests (`hover opens a popup card…`, `card stays in viewport…`) with:

```ts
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
  await page.evaluate(() => { (window as any).__pages = []; new MutationObserver(() => (window as any).__pages.push(document.querySelector('[data-pane]')!.getAttribute('data-page'))).observe(document.querySelector('[data-pane]')!, { attributes: true, attributeFilter: ['data-page'] }); });
  const b = (await page.locator('svg.wide [data-key="beta"]').boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await expect(page.locator('[data-pane-part]')).toContainText('BETA PART');
  expect(await page.evaluate(() => (window as any).__pages)).not.toContain('intro');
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
```

Add at the top level: `test('no popup card on any page')`. It visits all six routes and `/fixture`, hovers the first `.pr:visible` on each, and expects `.card` and `svg .cord` to have count 0.

`tests/e2e/contact.spec.ts`, desktop: `test('Copy works while a part is up')`. Hover `svg.wide [data-key="ctrl"]`, click `[data-copy-btn]` (grant `clipboard-read`/`clipboard-write` as the existing copy test does), and expect it to have text `Copied`.

Phone block: rename `nothing opens by itself, and no popup cards` to `nothing opens by itself`. Its `.card.in` line becomes `[data-pane]` having `data-page="intro"`.

- [ ] **Step 2: Run them to see them fail**

Run: `npx playwright test tests/e2e/interaction.spec.ts tests/e2e/contact.spec.ts`
Expected: FAIL (`data-page` never changes; `.card` exists).

- [ ] **Step 3: Add `get pinned()` to the object `initProbe` returns** (it returns the closure's `pinned`)

- [ ] **Step 4: Implement `initPane(probe, keys, root = document)` in `src/scripts/pane.ts`**

- Build `keys.length + 1` `<i>` squares in `[data-pane-dots]` (index 0 is the intro).
- `showPart(key)`: `detailFor(key)` into `[data-pane-part]`, toggle `.on` onto the part page, set `data-page="part"`, fill square `keys.indexOf(key) + 1`.
- `showIntro()`: the reverse, with square 0 filled.
- On `probe` events from `probe.svg`:
  - A key: cancel the grace, then `showPart`.
  - `null` with source `'hover'`: start a 150 ms grace that ends in `showIntro`.
  - Any other `null`: `showIntro` now.
  - Ignore events outside `PANE_MODE`.
- `[data-pane]` `pointerenter`: if a grace is pending, cancel it and call `probe.show(lastKey, 'hover')`, so the part stays lit.
- `[data-pane]` `pointerleave`: `probe.show(probe.pinned, 'hover')`.
- `[data-pane-intro]` `focusin`: `probe.show(null, 'key')`.

- [ ] **Step 5: Wire it and delete the popup**

`figure.ts`: for the wide svg only, `stops.push(initPane(probe, keys, document))`, where `keys` is the figure's `data-tour` list (the same list `initTour` gets). Remove `initCard`.

Delete `card.ts`, `place.ts`, `place.test.ts`, the card/cord CSS, `cardWidth`, and About's pintag `<style>` block. Update the comments and `CLAUDE.md` lines listed under **Files**.

- [ ] **Step 6: Run the whole suite**

Run: `npx astro check && npm test && npm run e2e`
Expected: PASS on desktop and phone, budgets included.

- [ ] **Step 7: Commit**

```bash
git add -A src tests CLAUDE.md
git commit -m "feat(pane): parts show in the pane; popup card, cord and router removed"
```

---

### Task 3: The cycle (replaces the tour, now on every page)

**Files:**
- Rename: `src/scripts/tour.ts` → `src/scripts/cycle.ts` (`git mv`)
- Modify: `src/scripts/figure.ts`
- Modify: `src/pages/index.astro` (add `tour={['u1', 'u2a', 'u2b', 'u2c', 'u2d', 'u3', 'u4', 'u5']}` to `<Figure>`)
- Modify: `CLAUDE.md`:
  - *Repo layout* `scripts/` row: `tour` becomes `cycle`.
  - *Motion*: "tour on section pages only (desktop)" becomes "the pane cycles intro → each part on every page (desktop)".
  - *Phone*: "no tour" becomes "no cycle".
- Test: `tests/e2e/interaction.spec.ts`, `tests/e2e/overview.spec.ts`, `tests/e2e/about.spec.ts`

**Interfaces:**
- Consumes: `Probe` with `pinned` (Task 2); `PANE_MODE` from `src/scripts/pane.ts`.
- Produces: `initCycle(probe: Probe, keys: string[], holders: HTMLElement[]): () => void`, with constants `INTRO_HOLD = 8000`, `PART_HOLD = 3600`, `RESUME = 6000`. `figure.ts` passes `holders = [fig, document.querySelector('[data-pane]')]` (without nulls).

- [ ] **Step 1: Write the failing tests**

`interaction.spec.ts` desktop:
- Rewrite `the tour opens parts by itself…` as `the cycle starts on the intro, then shows the first part`:
  - After 3 s, `[data-pane]` has `data-page="intro"` and `svg.wide .pr.on` count is 0.
  - Then, within a 10 s timeout, `[data-key="alpha"]` has class `on` and `[data-pane-part]` contains `ALPHA PART`.
- Add `hovering the figure holds the cycle`: hover `svg.wide` at (5, 5) at once, wait 10 s, and `[data-pane]` still has `data-page="intro"`.
- Add `a clicked part stays up after the mouse leaves`: click alpha (not a link), move to (2, 2), wait 7 s, and the pane still contains `ALPHA PART` and `data-page="part"`.
- Raise the `screen readers…` test's first timeout from 5000 to 10000.

`overview.spec.ts`: rewrite `no tour: nothing opens by itself` as `the cycle runs: intro first, then the CPU`. Within 10 s, `[data-key="u1"]` has class `on` and `[data-pane-part]` contains `ABOUT ME`.

`about.spec.ts`: raise `the tour opens the first fact pin by itself` to a 10000 timeout.

Top level, `test('navigating mid-cycle leaves one cycle, starting on the new intro')`:
- `goto('/about')`. Wait for one `svg.wide .pr.on` (10 s).
- Click the nav's Skills link. Expect `[data-pane]` `data-page="intro"` straight away.
- Within 10 s, exactly one `svg.wide .pr.on` with `data-key="c00"`.
- After 3.6 s, exactly one `svg.wide .pr.on` with `data-key="c01"`.

- [ ] **Step 2: Run them to see them fail**

Run: `npx playwright test tests/e2e/interaction.spec.ts tests/e2e/overview.spec.ts`
Expected: FAIL (the tour starts at 2.6 s on a part; the Overview has no tour).

- [ ] **Step 3: Turn `tour.ts` into `initCycle` in `cycle.ts`**

- Return a no-op unless `keys.length`, `matchMedia(PANE_MODE)` matches, and reduced motion is off.
- The pages are `[null, ...keys]`. Start on the intro. Each step waits `INTRO_HOLD` after the intro and `PART_HOLD` after a part, then calls `probe.show(page, 'tour')`. Use one chained `setTimeout`, not `setInterval`.
- A step is skipped (and re-scheduled) while held or while `probe.pinned !== null`.
- Holding: `pointerenter`/`focusin` on any holder holds; `pointerleave`/`focusout` starts `RESUME`. When `RESUME` ends, call `probe.show(null, 'tour')`, then step on as above.
- The stop clears every timer.

- [ ] **Step 4: Wire it in `figure.ts`** in place of `initTour`. Add the Overview's `tour` list. Update `CLAUDE.md`.

- [ ] **Step 5: Run the whole suite and build**

Run: `npx astro check && npm test && npm run e2e && npm run build`
Expected: PASS everywhere, budgets included.

- [ ] **Step 6: Commit**

```bash
git add -A src tests CLAUDE.md
git commit -m "feat(pane): the cycle steps intro → parts on every page, Overview included"
```

- [ ] **Step 7: Show Lee.** Run `npm run dev`. Give the URL, and say what to try:
  - The cycle on About.
  - Hovering between neighbouring parts.
  - Moving into the pane.
  - Copy on Contact.
  - A phone-width window.
