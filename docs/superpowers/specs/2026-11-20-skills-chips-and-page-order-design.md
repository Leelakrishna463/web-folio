# Skills chips and page order: design

Date: 2026-11-20. Status: awaiting Lee's approval.

## Why

Lee wants the Skills page to show **both his full range and how strong he is in each skill**. Today it draws 12
skills on four RAM sticks (3 chips each) and lists 7 more as a plain "Also" line, and the levels use jargon
("Daily driver"). Recruiters should see every skill at a glance, by its logo and name, with a plain level.
Lee also wants Experience to come right after the Overview, then Skills.

## Goals

1. Pages in this order: 1 Overview, 2 Experience, 3 Skills, 4 About, 5 Projects, 6 Contact.
2. All 19 skills on the Skills page, **each its own chip: icon on top, name underneath, level squares below**.
3. Levels in plain words: **Expert / Proficient / Familiar** (was Daily driver / Comfortable / Working knowledge).
4. The 7 new skills get a level placeholder in the JSON that Lee fills later.

## Non-goals

- No change to the four groups' meaning, the star topology, or the other pages' drawings.
- No new skills beyond the 19 Lee listed; no invented levels.

## Anti-goals

- Chips so small the names can't be read, on laptop or phone.
- Ragged sticks of different lengths (Approach B, rejected).
- Any level guessed for the 7 new skills.

## Approaches

- **A. Seven chip sites per stick (chosen).** Every stick has 7 sites; chips fill from the left, strongest first;
  unused sites are bare footprints (dashed outline, like unpopulated pads on a real DIMM). Chips are one size and
  line up in columns across the sticks. The group name moves above the stick to give the chips the width.
- B. Each stick only as long as its group. Rejected: ragged, and real sticks in one machine match.
- C. One long row of 19. Rejected: chips too small, and the groups are lost.

## Content

Levels: 3 = Expert, 2 = Proficient, 1 = Familiar. Order within a stick is the JSON order, written as below:
highest level first, placeholders last. The code does not re-sort, so Lee controls the order when he fills levels in.

| Stick (id, group, short) | Chips |
|---|---|
| A1 · Languages · LANG | Python (3), C++ (1), JavaScript (1) |
| A2 · Skill set · WEB | Django (3), DRF (3), FastAPI (2), Flask ([level]), Celery ([level]), pytest ([level]) |
| B1 · Data · DATA | MongoDB (3), PostgreSQL (2), Redis (2) |
| B2 · Infra · INFRA | Docker (2), Kafka (2), Elasticsearch (2), Kubernetes ([level]), Nginx ([level]), Ansible ([level]), Git ([level]) |

- Existing notes stay (Python "Core language.", Django "Main web framework.", MongoDB, Kafka).
- The "Also" list is gone from the JSON and the page: every skill is on a chip.
- "Strongest" (the Skills page role line) stays Python, Django, MongoDB.

## Data and schema

- `skills.json`: `loadLegend` becomes `{ "1": "Familiar", "2": "Proficient", "3": "Expert" }`.
- A chip's `load` is `1 | 2 | 3` **or the placeholder string `"[level]"`**. Lee replaces it with a number later.
- `chips`: 1 to 7 per module (was exactly 3); no `null` free sockets any more. `also` is removed from the schema.
  `next` stays optional and unused.
- A placeholder level renders as three hollow squares, and its text reads "[level]" (pane, panel, screen readers).
  The build must not fail on it.

## Skills page drawing (wide)

- Four sticks stacked as now, each with 7 equal sites in one row; the group name and `DIMM_<id> · 16 GB` sit above
  the stick's top-left edge, in the existing silkscreen style.
- Each chip: the skill's icon centred in the upper part, its name (own case, e.g. "PostgreSQL") underneath,
  condensed lettering fitted to the chip width, then the three level squares.
- Lit level: chip glow keeps following the level (3 brightest), as today.
- Each chip is its own probe part: hover, focus, tap and the tour cycle work per chip as today.

## Skills page drawing (phone)

- Each stick wraps its 7 sites into two rows (4 + 3); chips at least ~64 px wide so names read.
- Tapping a chip fills the bottom panel as today.

## Overview board

- The small sticks show every chip as an icon only (no names), up to 7 per stick, as the board does now with 3.
- Sticks' details text lists each skill with its plain level ("Python · expert"; placeholder "Flask · [level]").

## Icons

Add: Kubernetes, Flask, Nginx, Ansible, Git, pytest (Devicon, plain variants) and Celery (Simple Icons; Devicon
lacks it), stored the same way as the existing ones in `src/lib/icons.ts` (path data only, minified, source noted).

## Page order

- Header links reordered; numbers follow (Experience 2, Skills 3, About 4).
- Overview screen-reader labels: "Opens page N" updated to match.
- Copy elsewhere that uses the old level words: About's Python pin "Daily driver, with Django." becomes
  "Expert; used daily with Django." (same fact, plain words).

## Project docs

`PRODUCT.md` ("Content counts…: 4 skill groups × 3 chips + one free slot") and `CLAUDE.md` (page list, "RAM load
levels are guesses") are updated to match: 4 groups, up to 7 chips each, 19 skills, levels Expert / Proficient /
Familiar, 7 awaiting Lee.

## Tests

- Unit: schema accepts 1–7 chips and the `"[level]"` placeholder; rejects 8; the loader keeps the placeholder as is.
  Replace the old "4 modules × 3 sites, one free socket" check with "4 modules, 19 skills, no free sockets".
- E2E: header order; every skill on the Skills page by name; a placeholder chip shows "[level]" in the pane; the
  phone layout's chip names are not clipped.

## Left to the builder

Exact chip sizes, icon size, lettering size and the sticks' vertical spacing, within the anti-goals above; the
Overview tour order (keep the board's current order).
