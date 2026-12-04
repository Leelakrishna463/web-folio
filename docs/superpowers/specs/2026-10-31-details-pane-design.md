# The details pane: replacing the popups (design)

Date: 2026-10-31 · Status: draft for Lee's approval · Mockups: `.superpowers/brainstorm/52-1793439843/content/`
(`pane-is-intro.html`, layout B; `other-pages.html`)

## 1. Intent

On laptops, hovering a part opens a popup card. The card is placed by a router (`src/lib/geom/place.ts`) that hunts
for clear space beside the drawing and runs a cord to it, so it lands somewhere different on every page and for every
part. Lee's complaint: **the popup's position is not consistent across pages.**

The fix: no popups. The page's left column *is* the details pane. Its default page is the page's own intro text;
hovering a part, or the automatic cycle, swaps that text for the part's details in the same place; leaving brings the
intro back. One predictable place to read, on every page.

## 2. Goals, non-goals, anti-goals

**Goals**
1. Every popup card and cord is gone, on every page.
2. On desktop, a part's details always appear in the same place: the left column, under the page heading.
3. The intro is the pane's first page and its resting state.
4. Every page behaves the same, the Overview included.

**Non-goals**
- Phones and touch: unchanged (the docked bottom panel, `DetailPanel.astro` + `panel.ts`).
- The drawings: unchanged (glow, lit nets, "LEE" bits on buses, blips, ghosts).
- Content and the data schema: unchanged. The pane shows exactly what the popup showed, from the same
  `<template data-detail>` elements.

**Anti-goals: fails even if it technically works**
- The left column jumps, resizes, or reflows as parts change. The pane is a fixed frame; only its contents fade.
- A recruiter can't find who this is, or can't reach the email on Contact, because the cycle swapped it away.
- Flicker: moving the mouse from one part to the next must not flash the intro in between.
- Busy motion. The swap is a short crossfade, calm, and off under reduced motion.

## 3. Layout (desktop: ≥ 900 px wide, fine pointer)

Layout **B** (Lee's choice). The left column is a flex column:

1. **Fixed top**: never swaps.
   - The page `h1` and the role line (`.role`) where the page has one.
   - **Contact only:** the email address and its Copy button (`.mail`) sit here too, under "Let's talk".
2. **The pane**: fills the rest of the column's height (the column fills the stage's height). A thin
   `var(--rule)` border on `var(--paper)`, matching the mockup. It holds pages stacked in the same box; one is shown.
   - **Intro page**: everything the `Intro` showed under the role line, in order: lede, the page's slot content
     (Overview's status line and quick list, About's quick list, Skills' legend and "Next in the pipeline", buttons,
     …), and the hint line last.
   - **Part page**: the part's details, cloned from its `<template data-detail>` into the pane. The header bar
     (`.dt-hd`) runs to the pane's edges, as in the mockup; the body uses the existing `.dt-bd` styles, set larger
     to suit the column (mockup: title ~19 px, body ~18 px, small labels ~13 px).
   - A row of small squares at the bottom-left: one per page (intro + each part), the current one filled. Visual
     only (`aria-hidden`).

**One column width on every page** (Lee's choice). Today the column is `fit-content(var(--intro-w, 32rem))`, so its
width follows each page's intro (and the Overview caps it at 27rem). That would put the pane at a different width, and
its top at a different height, on every page. Instead the column gets one fixed width on all six pages, and pane
content never widens it. The mockup's ~31% of a 1280 px screen (about 25rem) is the starting point; the builder picks the
final value, as a single token, so the widest page heading ("Experience", "Let's talk") fits at the largest `h1` size
on one line.
- Lee accepted that the drawing shrinks a little on pages where the column is narrow today. The builder re-checks at
  1280×720 and 1440×900 that every drawing's lettering still reads, and that nothing in the drawing clips.
- `Stage`'s `introWidth` prop (used by the Overview) goes, along with `--intro-w`.
- The column's content moves from vertically centred to top-aligned so the pane can fill below, and the `h1`/role
  block is the same height on every page so the pane's top edge lines up across pages. Pages with no role line
  (Contact) fill that space with their fixed content (the email).

**Short windows:** if a page's content is taller than the pane, that page scrolls inside the pane (my call; it should
be rare at 1280×720 and up).

**Below 900 px, or a coarse pointer:** today, 640–900 px with a mouse gets popups over a stacked layout. With popups
gone, the docked bottom panel covers that whole range: its media query becomes `(max-width: 899px), (pointer: coarse)`
(my call). In that range the intro renders as it does today: all of it, no pane frame, no squares.

## 4. Behaviour

**What shows** follows `probe.ts` exactly as it works today (my call: no change to `probe.ts`'s rules, so the phone
panel is untouched). The pane listens to the same `probe` events the card did: a key shows that part's page; `null`
shows the intro. In today's rules:
- Hovering a part shows it, even over a pinned part; leaving goes back to the pinned part, or to nothing.
- Focus (tab, arrows, or the focus a click brings) shows the focused part; blur goes back to the pin, or to nothing.
- Clicking a non-link part toggles its pin; Escape clears the pin and focus.
- The cycle is held while a pin stands (my call), and resumes 6 s after the pin is cleared and the reader has left.

**Hover.** Entering a part shows its page and lights it (as now). When a hover ends (`probe` → `null` with source
`hover`), the pane waits a short grace (about 150 ms, my call) before showing the intro; any new key within the grace
cancels it, so moving between neighbouring parts never flashes the intro. Other sources (Escape, blur, the cycle) swap
at once.

**The pane itself** (my call):
- The pointer inside the pane holds the cycle and keeps whatever page is up, so a part's page can be read, selected
  or scrolled after the mouse leaves the part. The grace above is cancelled when the pointer enters the pane. Leaving
  the pane returns to the intro, and the cycle resumes after 6 s.
- Focus moving into the intro page (tabbing to "Résumé PDF", "Email Lee", …) shows the intro at once and holds the
  cycle while focus stays there. A button can never be focused while it is faded out.
- Hidden pages get `pointer-events: none`, and the hidden part page's contents are `aria-hidden`, so nothing faded
  out can be clicked. The intro page is never made `inert` or `hidden` (see *Screen readers*).

**The cycle** replaces the tour (`tour.ts`) and drives the pane and the drawing together, through the same
`probe.show(key, 'tour')`:
- Order: the intro, then each part in the figure's `tour` list, then back to the intro.
- Timing: the intro holds about **8 s**, each part about **3.6 s**. It starts on the intro, so the first part shows
  ~8 s after load.
- Hovering or focusing inside the figure holds the cycle; after the reader leaves, it resumes after **6 s** (the
  current tour rule), starting from the intro.
- **Overview** gets a `tour` list for the first time: CPU, the four RAM sticks, SSD, GPU, NIC.
- No cycle under `prefers-reduced-motion`, on touch, or below 900 px (as now).

**Keyboard.** Focus on a part shows its page; Arrow keys move between parts (as now); Escape returns to the intro.

**Clicks** behave as now: Overview parts open their page; About's email/résumé pins and Contact's controller/PCIe
copy or download. The part page's red action line (`.dt-act`) says so, as the popup did.

**About:** the rule that fades a pin's name tag while its popup is open (`about.astro` `<style>`) goes; tags stay
visible.

**Motion.** Pages crossfade in place: opacity only, ~250 ms ease-out. Under reduced motion, pages swap instantly.

**Screen readers.** Unchanged: the page's single live region announces a part on focus, tap or key, never on hover or
cycle steps. The pane's part pages are `aria-hidden` (as the card was). The intro page stays readable at all times:
hidden pages are made invisible with opacity, not `display: none` or `hidden`, so the intro is never removed from the
accessibility tree or from search engines.

**No JavaScript:** the intro page shows; the pane never changes; the existing `<noscript>` facts list still shows.

## 5. What goes

- `src/scripts/card.ts`, the cord path, `.card` / `svg .cord` styles in `detail.css`.
- `src/lib/geom/place.ts` and `tests/unit/place.test.ts`.
- `Figure`'s `cardWidth` prop / `data-card-w` (used by Projects).
- `tests/e2e/helpers.ts` `expectCardsInViewport` and the "popup cards stay in the window" tests on each page.
- `svg .ext` (a part's lead shooting out) stays: it belongs to the probed part, not the popup.

## 6. Docs to update

- `CLAUDE.md`, *Visual language*: replace the **Popups** line with the pane; *Motion*: the tour becomes the cycle,
  on every page including the Overview; *Repo layout*: `geom/` no longer has the popup router; `scripts/` loses
  `card`, gains the pane.
- `Details.astro` / `detail.ts` / `lib/detail.ts` comments that mention the popup card.

## 7. Testing and done

Done means `npx astro check`, `npm test`, `npm run e2e` (desktop + phone) and `npm run build` all pass, and Lee has
seen it running.

Replace the popup tests with:
- Hovering a part shows its details in the pane, and the intro is not visible; leaving restores the intro.
- Moving straight from one part to the next never shows the intro in between.
- Escape returns the pane to the intro.
- The cycle shows the intro first, then the first part; hovering holds it.
- Overview: the cycle now runs (the old "no tour: nothing opens by itself" test inverts).
- Contact: the email and Copy button stay visible while a part is shown.
- The pane's box doesn't move or resize as its page changes, and has the same left, top and width on all six
  pages (compare bounding boxes at 1280×720).
- Phone: unchanged behaviour, no pane frame.
- No `.card` element exists on any page.

## 8. Left to the builder

- Component shape: e.g. `Intro` grows a `fixed` slot (Contact's email) and renders the pane frame; a new
  `src/scripts/pane.ts` replaces `card.ts` and `tour.ts`, booted from `figure.ts`.
- Exact sizes, square size, and the border weight, within the mockup's look and the tokens in `tokens.css`.
- Whether the pane is one element per page (cloned once) or one part slot refilled on each change.
