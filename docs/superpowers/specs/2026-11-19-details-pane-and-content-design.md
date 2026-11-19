# Details pane polish and real content: design

Date: 2026-11-19. Status: awaiting Lee's approval.

## Why

Lee finds the details pane (the left column on laptops) messy, and the site still shows `[bracketed]` placeholders.
Recruiters read this column first; engineers read the details. Both need it calm, consistent and full of real facts.

## Goals

1. Every placeholder replaced with Lee's real details (below).
2. The pane reads the same way on every page: one meaning for each line, numbers easy to scan.
3. Leftover space no longer looks like an empty box.

## Non-goals

- The Contact page's NIC drawing, and the Projects page's own drawing (repo links there come later).
- Phone layout changes beyond what the new content needs.

## Anti-goals

- Nothing overloaded or artificial; no new colours.
- No invented facts: anything Lee did not say stays out or stays `[bracketed]`.

## Approaches (Lee picked in the browser)

| Option | Trade-off |
|---|---|
| **A · Framed, full height, lighter** (picked) | Keeps a fixed height, so nothing jumps as the cycle moves; drops the filled background (corner marks + faint hairline) so spare space reads as page, not empty box |
| B · Card only as tall as its content | Tidy for long entries, but the bottom edge jumps as the cycle swaps parts |
| C · No box, a lit trace down the side | Most open, but the column stops reading as one fixed panel |

## Design: the pane

- **Frame:** no fill; a faint hairline with the existing corner marks (which still light when a part is up). Progress
  bars stay at the bottom.
- **Label line** (small capitals above the title) always says *where the part sits on the board*, and nothing else:
  Overview "U3 · SSD"; About "Pin 4"; Skills "DIMM A1 · Languages"; Experience "U3 · Controller · current role" /
  "U3 · NAND 1"; Projects "VRAM 01"; Contact by part ("Controller", "PHY 1"…).
- **Title:** the thing's real name in its own case (PrivateCircle, astral-wing, Python), one size and style everywhere.
- **One meta line** under the title, never repeating the label: role · dates (Experience), stack (Projects), level
  (Skills), and so on.
- **Body:** results as a list with small amber squares; numbers picked out in bright amber (marked in the data as
  `**65 s → 4 s**`, never split across lines).
- **Gone:** "I/O", "LOAD", repeated dates, and the lone "OPEN THE PAGE" label, which becomes a real link line
  ("Open the page →").
- **Overview's part pages say more:** U3 lists the three roles and years; U4 the three projects with one line each;
  U2 sticks their skills with levels; U5 the channels.

## Design: content

**Profile:** work mode "On-site or remote"; reply time "24 hours"; LinkedIn
`https://www.linkedin.com/in/leelakrishna-thiyagarajan/`, GitHub `https://github.com/Leelakrishna463`, Codeforces
`https://codeforces.com/profile/lee_463`; résumé at `/resume.pdf` (Lee adds the file as `public/resume.pdf`).

**Experience** (each role: one headline for the drive and board, plus a `highlights` list for the pane and the
Experience page; the schema gains `highlights`):

- embedUR Systems · Software Engineering Intern (client: Cisco) · Apr 2021 – Dec 2021. Headline: fixed issues on
  Cisco access points built on Qualcomm chipsets, and cut support resolution times. Highlights: Lee's three bullets.
- Decathlon Technology UK · Software Engineer, Backend · Jan 2022 – Sep 2024. Headline: order processing API in
  Django, DRF and Celery, 60% faster; services that added £1M to 2022 turnover. Highlights: Lee's six bullets.
- PrivateCircle · Software Engineer · Sep 2024 – now. Headline: a 120M-record MongoDB job from 20 min to 5 s; slow
  APIs from 65 s to 4 s. Highlights: Lee's six bullets.

**Projects:**

- astral-wing (OpenTofu · Ansible · Docker). Problem: wanted to learn how systems run at scale, and to stop depending
  on outside cloud services for my own data. What I did: a self-hosted personal cloud, servers set up with OpenTofu
  and Ansible, apps in Docker, including my password vault. Result: my password vault and personal apps run on my own
  infrastructure, with no external cloud dependency.
- web-folio: unchanged.
- song-guider (Python · FastAPI). Problem: wanted hands-on experience with a basic machine-learning algorithm. What I
  did: a FastAPI service that suggests songs from mood and weather. Result: a standalone REST API application.

**Skills (RAM):** LANG Python (daily driver) · C++ (working knowledge) · JavaScript (working knowledge); WEB Django
(daily) · DRF (daily) · FastAPI (comfortable); DATA PostgreSQL (comfortable) · MongoDB (daily) · Redis (comfortable);
INFRA Docker · Kafka · Elasticsearch (all comfortable). No free slot. "Also:" Kubernetes, Flask, Celery, Nginx,
Ansible, Git, pytest (the schema gains `also`; `next` becomes optional, since there is no free slot to show it).
Icons: add FastAPI, MongoDB, Elasticsearch, Kafka, JavaScript (Devicon); drop those the board no longer draws.

**Contact intro:** "One channel, one address" no longer holds; it becomes "Email first; LinkedIn, GitHub and
Codeforces too."

## Calls made without asking (Claude's)

- "Strongest" on the Skills page becomes Python, Django, MongoDB (the daily drivers).
- The headline ("…with Python, Django and PostgreSQL"), the core stack and the CPU lid text are left as they are.
- The drive splits "Decathlon Technology UK" by length: DECATHLON / TECHNOLOGY UK.

## Left to the builder

- Exact sizes and spacing of the pane, checked in screenshots on every page, desktop and phone.
- Wording of each Overview part page, from the facts above.
- Updating tests that assert the old labels and content.
