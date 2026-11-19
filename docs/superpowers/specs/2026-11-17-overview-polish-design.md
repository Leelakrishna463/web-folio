# Overview polish: design

Date: 2026-11-17. Status: awaiting Lee's approval.

## Why

Lee looked at the Overview (landing page) and found it lagging, cluttered by a stray line, and wrong in places: his
full name overflows, the logo shows a part code instead of "Lee", the roles on the drive are unreadable, the NIC
ports don't look like ports, "Active" doesn't stand out, and the details box doesn't line up with anything.
Recruiters land here first, so name, availability and the board need to read at a glance.

## Goals

1. Hovering the CPU no longer lags.
2. No line shoots out of a part on hover (any page).
3. The full name fits; the header logo reads "Lee".
4. Company names on the drive are readable.
5. NIC jacks look like real RJ45 ports; the NIC carries a chip per profile (LinkedIn, GitHub, Codeforces).
6. "Active" catches the eye, right under the name.
7. The details box and the board share one band; the box starts at the same height on every page.

## Non-goals

- The Contact page's own NIC drawing and its copy ("One channel, one address"): next, as their own file.
- Clickable profile links: on the Overview the whole NIC still opens Contact; the links become clickable on Contact.
- The broken Vitest setup (fails before any test runs): a separate fix.

## Anti-goals

- Nothing overloaded or artificial (CLAUDE.md). No new colours: amber, plus green only for "ok / link".
- No heavier page: `index.html` stays around 12.5 KB gzipped; no new client JS.
- No invented details: profile URLs stay `[bracketed]` until Lee supplies them.

## Approaches (chosen in the browser mockups)

| # | Options shown | Lee picked |
|---|---|---|
| 1 Drive names | A taller drive, names on two lines · B same size, condensed letters | **B** |
| 2 NIC jacks | A RJ45 opening, LEDs on top · B opening flipped, LEDs beside the latch | **A** |
| 3 NIC chips | A email leads, three profile chips wired into it · B four equal chips | **A** |
| 4 Status | A green badge in place · B same badge right under the name · C green edge, bigger text | **B** |
| 5 Box | A box and board share one band · B shorter box sized to its fullest page | **A** |
| 5b Heading block | A taller on every page, box never moves · B taller on the Overview only | **A** |

## Design

### Fixes

- **CPU hover lag.** Hovering the CPU lights all 32 bus lanes; each moving bit stream carries two `drop-shadow`
  filters, re-rendered every frame. Remove the filters from `.bits.live`; give lit lanes their glow from a static
  wider, low-opacity stroke instead. Measure before and after (Chrome performance panel, 4× CPU throttle, CPU
  hovered for 5 s); if frames still drop, the next suspects are the per-pin `drop-shadow` on `.pin` and `.pcb`.
- **The hover line.** The `.ext` lead was the cord to the popup card the details pane replaced. Remove it everywhere:
  `Probe`'s `lead` prop, `Chip`'s `probe.lead`, the `.ext` CSS, and every `lead=` in pages and parts.
- **Name.** Rename the profile field `partNumber` (which now holds the full name) to `fullName` in `schema.ts` and
  `profile.json`. The Overview heading shows `fullName` on two lines. Headings site-wide cap at the size where
  "Thiyagarajan" fits the 28rem column (about 62 px instead of 76). Page titles that used the part code use the name.
- **Logo.** The header shows `profile.name` ("Lee") instead of the hard-coded `LEE-5Y`; its small line is unchanged.

### Look

- **Drive (U3).** Same size and position. Each chip: company name on one line in Archivo's narrowest width (about
  10 px), then years only (`2021`, `2022–2024`, `2024–NOW`; one year when from and to match). Full months stay in the
  details pane. Wide and narrow builds.
- **NIC jacks.** Each jack: housing, an opening with the latch notch at the bottom and 8 contacts, a green link LED
  top-left and the blinking amber activity LED top-right.
- **NIC chips.** `BUFFER` goes. In its place, one chip per entry in a new `profile.links` list (`{ name, url }`),
  stacked and each wired to the EMAIL controller with a straight trace. Lee's three: LinkedIn, GitHub, Codeforces,
  URLs `[bracketed]` for now. The U5 details text names the channels from the same list.
- **Status.** Moves out of the intro text to directly under the name, above the role line (a new `status` slot in
  `Intro`). A box tinted green, a glowing green LED with a slow ring pulse (no pulse under reduced motion), "ACTIVE"
  in green capitals, then the status text in bright ink.
- **Layout.** On laptops the heading block grows on every page to fit two-line name + badge + role (≈13rem, measured),
  so the box starts at the same height everywhere. The figure sits in the same band as the box: its top and bottom
  line up with the box's. Shared layout, so section pages get it too.

## Calls made without asking (Claude's)

- `profile.links[].url` is plain text in the schema, not a URL type, so `[bracketed]` placeholders pass the build.
- About's CPU lid line that printed the part code (`… · e3`) is dropped rather than replaced.
- On phones the badge also sits right under the name (the same `Intro` order); nothing else about phones changes.

## Left to the builder

- Exact heading-block height, heading size, condensed font size and chip sizes, measured in the browser.
- How the bus glow is drawn without filters, as long as it looks about the same.
- Checking every section page still looks right with the taller heading block and the figure in the box's band.
- Updating the e2e tests that assert the old header, heading and status.
