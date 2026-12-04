# Skills chips and page order Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every one of Lee's 19 skills on its own RAM chip (icon, name, plain level), and pages ordered Overview, Experience, Skills, About, Projects, Contact.

**Architecture:** The skills JSON grows to up to 7 chips per module with a `"[level]"` placeholder allowed; one small level helper turns a level into filled squares and a word. `Dimm.astro` is redrawn with 7 fixed sites; `BoardRam.astro` draws up to 7 icons per stick. The header's link list sets the page order.

**Tech Stack:** Astro 5, TypeScript, zod (astro/zod), Vitest, Playwright, svgo for icon paths.

**Spec:** `docs/superpowers/specs/2026-11-20-skills-chips-and-page-order-design.md`

## Global Constraints

- Levels: 3 = "Expert", 2 = "Proficient", 1 = "Familiar". Placeholder value exactly `"[level]"`.
- 4 modules (A1, A2, B1, B2), 1–7 chips each, no `null` sockets; `also` removed; `next` optional.
- Chip order = JSON order; never re-sorted in code.
- Never invent a level. The 7 new skills (Flask, Celery, pytest, Kubernetes, Nginx, Ansible, Git) stay `"[level]"`.
- Visual language unchanged: one amber, Archivo, straight lines; chip names in their own case on the Skills page.
- Page order: 1 Overview, 2 Experience, 3 Skills, 4 About, 5 Projects, 6 Contact.

## Review Focus

1. A placeholder chip anywhere (Skills chip, pane, phone panel, Overview label) shows "[level]" and three hollow squares, never "undefined" or a crash. Test in Task 1 (unit) and Task 3 (render).
2. The longest name ("Elasticsearch", "PostgreSQL", "Kubernetes") fits its chip at both builds. Test in Task 3.
3. A stick with fewer than 7 chips draws bare footprints for the rest, which are not probe-able. Test in Task 3.
4. An 8th chip in the JSON fails the build loudly. Test in Task 1.
5. Every skill without an icon would fall back to its name as text; all 19 must have an icon. Test in Task 2.

---

### Task 1: Data, schema and plain level words

**Files:**
- Create: `src/lib/level.ts`
- Modify: `src/lib/schema.ts:6,43-56`, `src/data/api/v1/skills.json`, `src/lib/detail.ts:8`, `src/components/layout/Details.astro:20`, `src/data/api/v1/about.json:3`
- Test: `tests/unit/api.test.ts`, `tests/unit/level.test.ts`

**Interfaces:**
- Produces: `type Load = 1 | 2 | 3 | '[level]'`; `filled(l: Load): 0 | 1 | 2 | 3` (placeholder → 0); `levelName(l: Load, legend: Record<1|2|3, string>): string` (placeholder → `'[level]'`). `Row` load variant becomes `{ load: Load; text: string }`.

- [ ] **Step 1: Failing tests.** `level.test.ts`: `filled(3) === 3`, `filled('[level]') === 0`, `levelName(2, {1:'Familiar',2:'Proficient',3:'Expert'}) === 'Proficient'`, `levelName('[level]', …) === '[level]'`. In `api.test.ts` replace "exactly 4 modules of 3 chip sites, one free socket" with "skills: 4 modules, 19 skills, no free sockets" (`modules.length === 4`, total chips 19, no `null`, every module 1–7 chips, `loadLegend` equals `{1:'Familiar',2:'Proficient',3:'Expert'}`); add "keeps a [level] placeholder" (Flask's `load === '[level]'`) and, in the schema block, "rejects an 8-chip module" via `remote()`.
- [ ] **Step 2:** `npm test` → the new tests fail.
- [ ] **Step 3: Implement.** `level.ts` as above. Schema: `load` union adds `z.literal('[level]')`; `chips: z.array(skillChip).min(1).max(7)`; drop `also`. JSON rewritten in the spec's table order (A2 group "Skill set"; B1 MongoDB first; new chips `"load": "[level]"`), `also` removed, legend renamed. `detail.ts` imports `Load`; `Details.astro` uses `filled(r.load)`. About's Python pin line: `"Expert; used daily with Django."`.
- [ ] **Step 4:** `npm test` and `npx astro check` → pass (skills page may still compile against `also`; fix references in Task 3, or guard now).
- [ ] **Step 5:** Commit `feat(skills): 19 skills, plain levels, [level] placeholder`.

### Task 2: Seven new icons

**Files:**
- Modify: `src/lib/icons.ts`
- Test: `tests/unit/level.test.ts` (or a new `tests/unit/icons.test.ts`)

**Interfaces:**
- Consumes: `iconFor(name)` as is. Produces: keys `kubernetes`, `flask`, `nginx`, `ansible`, `git`, `pytest`, `celery`.

- [ ] **Step 1: Failing test** `icons.test.ts`: for every chip name in `skills.json`, `iconFor(name)` is defined.
- [ ] **Step 2:** run → fails for the 7.
- [ ] **Step 3:** Fetch Devicon v2.16.0 `icons/<name>/<name>-plain.svg` (fall back to `-original`) for kubernetes, flask, nginx, ansible, git, pytest, and Simple Icons v16.38.0 `icons/celery.svg`; strip colours, minify paths with svgo precision 1, add entries in the existing format with `// Devicon` / `// Simple Icons`. Wordmark-only shapes get a `box`.
- [ ] **Step 4:** run → pass.
- [ ] **Step 5:** Commit `feat(icons): kubernetes, flask, nginx, ansible, git, pytest, celery`.

### Task 3: Skills page, seven-site sticks

**Files:**
- Modify: `src/components/parts/Dimm.astro` (rewrite), `src/pages/skills.astro`
- Test: `tests/unit/components.test.ts`, `tests/e2e/skills.spec.ts`, `tests/e2e/quality.spec.ts:14`

**Interfaces:**
- Consumes: `filled`, `levelName`, `Load` (Task 1); `iconFor`, `ICONS`, `Icon`, `IconDefs` (Task 2).
- `Dimm` props unchanged except `next` removed. Chip probe keys stay `c<module><chip>`.

- [ ] **Step 1: Failing tests.** Unit: render `Dimm` (big and narrow) for a 7-chip module whose names include "Elasticsearch" and a `"[level]"` chip: 7 `.pr` groups; each name appears in own case; computed font size × length × 0.52 ≤ chip width − 8; placeholder chip has 0 filled squares and its aria-label contains "[level]". Render a 3-chip module: 3 `.pr`, 4 footprints (`.dash`) with no `tabindex`. E2E `skills.spec.ts`: drop `also`/`FREE`/free-socket tests; every chip name visible in the figure (own case); `.pr` count 19; `.pr.l3` count = chips with load 3; hovering Flask shows "[level]" in the pane. `quality.spec.ts` facts: chip names only.
- [ ] **Step 2:** run unit → fail.
- [ ] **Step 3: Implement Dimm.** Wide: one row of 7 equal sites; group label + `DIMM_<id> · 16 GB` above the stick's top-left; each chip = `Chip` (pins `tb`, `lit` = `filled(load) || 1`, no label) containing `Icon` in the upper half, the name (`fit()`, class `lab`, own case) below it, three squares (`filled`) under the name. Unused sites: dashed footprint only. Narrow: sites wrap 4 + 3 (stick height doubles); chips ≥ 64 units wide in the 360 viewBox. Labels: `${name}, ${group}: ${levelName(load)}.${note}`.
- [ ] **Step 4: Skills page.** Remove the "Also" paragraph and `next` usage; details rows `{ load, text: levelName(load, legend) }`; legend list reads Expert/Proficient/Familiar from data; re-space `WIDE.at` / `NARROW.at` and the narrow viewBox height for the taller sticks and labels; render `<IconDefs names={…all chip icons} />` in the Figure.
- [ ] **Step 5:** `npm test`, `npx astro check`, screenshots of `/skills` at 1440×900, 1280×720 and 390×844 → names readable, nothing clipped.
- [ ] **Step 6:** Commit `feat(skills): seven-site sticks, each skill its own icon chip`.

### Task 4: Overview board sticks and labels

**Files:**
- Modify: `src/components/parts/board/BoardRam.astro`, `src/pages/index.astro:56-66`
- Test: `tests/e2e/overview.spec.ts:15` (already checks every name in the stick labels)

- [ ] **Step 1:** `BoardRam`: chip width from `max(3, chips.length)` sites, icons only, no `FREE` branch (type `chips: string[]`).
- [ ] **Step 2:** `index.astro`: stick `levels` text `${name} · ${levelName(load).toLowerCase()}` (placeholder unchanged), `filled()` for squares; drop the free-socket wording; collect all icons for `IconDefs`.
- [ ] **Step 3:** `astro check`; screenshot `/` at 1440×900 and phone → icons legible, sticks unchanged in size.
- [ ] **Step 4:** Commit `feat(overview): sticks carry every skill icon`.

### Task 5: Page order and project docs

**Files:**
- Modify: `src/components/layout/Header.astro:7-14`, `src/pages/index.astro:47-50,63`, `PRODUCT.md`, `CLAUDE.md`
- Test: `tests/e2e/shell.spec.ts`

- [ ] **Step 1: Failing test** in `shell.spec.ts`: nav link texts in order `1 Overview, 2 Experience, 3 Skills, 4 About, 5 Projects, 6 Contact`.
- [ ] **Step 2:** Reorder `LINKS`; Overview labels: CPU "Opens page 4", SSD "page 2", RAM "page 3", GPU 5, NIC 6.
- [ ] **Step 3:** `PRODUCT.md` content counts → "4 skill groups, up to 7 chips each (19 skills); levels Expert / Proficient / Familiar; 7 awaiting Lee"; `CLAUDE.md` page list order and next-steps line about levels.
- [ ] **Step 4:** `npm test`, `npx astro check`, `npm run build` → pass.
- [ ] **Step 5:** Commit `feat(nav): Experience second, Skills third`.
