import { describe, it, expect, beforeAll } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Chip from '../../src/components/svg/Chip.astro';
import Net from '../../src/components/svg/Net.astro';
import Trace from '../../src/components/svg/Trace.astro';
import EdgeConnector from '../../src/components/svg/EdgeConnector.astro';
import Figure from '../../src/components/svg/Figure.astro';
import Ghost from '../../src/components/svg/Ghost.astro';
import Intro from '../../src/components/layout/Intro.astro';
import { fingers } from '../../src/lib/geom/edge';

let c: AstroContainer;
beforeAll(async () => { c = await AstroContainer.create(); });
const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;

describe('Chip', () => {
  it('fits a long label inside its box', async () => {
    const label = 'A'.repeat(40);
    const html = await c.renderToString(Chip, { props: { x: 0, y: 0, w: 120, h: 40, label } });
    const size = Number(html.match(/font-size="([\d.]+)"/)![1]);
    expect(size * 0.64 * label.length).toBeLessThanOrEqual(120 - 12 + 1e-6);
  });

  it('becomes a probe-able part when given a probe', async () => {
    const html = await c.renderToString(Chip, { props: { x: 0, y: 0, w: 80, h: 40, label: 'SQL', probe: { key: 'sql', label: 'SQL: daily driver' } } });
    expect(html).toMatch(/<g[^>]*class="pr[^"]*"[^>]*/);
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('data-key="sql"');
    expect(html).toContain('aria-label="SQL: daily driver"');
  });

  it('draws its pin rows and pin-1 mark', async () => {
    const html = await c.renderToString(Chip, { props: { x: 0, y: 0, w: 80, h: 40, pins: 'tb' } });
    expect(count(html, /class="pin"/g)).toBe(2);
    expect(html).toContain('<circle');
  });
});

describe('Net', () => {
  it('draws the net and its bits with the same keys', async () => {
    const html = await c.renderToString(Net, { props: { points: [[0, 0], [10, 0], [10, 10]], keys: 'u4 u1' } });
    expect(count(html, /data-net="u4 u1"/g)).toBe(2);
    expect(html).toContain('class="net');
    expect(html).toContain('class="bits');
  });

  it('carries a lane of LEE when given one', async () => {
    const html = await c.renderToString(Net, { props: { points: [[0, 0], [10, 0]], keys: 'u4', lane: 1 } });
    expect(html).toContain('stroke-dasharray="9 7 9 7 9 7 0 32"');
  });
});

describe('Trace', () => {
  it('draws copper, and a blip when asked', async () => {
    const plain = await c.renderToString(Trace, { props: { points: [[0, 0], [10, 0]] } });
    expect(plain).toContain('class="trace"');
    expect(plain).not.toContain('blip');
    const lit = await c.renderToString(Trace, { props: { points: [[0, 0], [10, 0]], blip: { seed: 3, inward: true } } });
    expect(lit).toContain('class="blip"');
    expect(lit).toContain('data-seed="3"');
  });
});

describe('EdgeConnector', () => {
  it('snug: renders every finger but two, and a keyslot', async () => {
    const o = { x: 0, y: 0, len: 100, d: 10, side: 'b' as const, key: 30, pitch: 5 };
    const all = fingers({ ...o, key: undefined }).fingers.length;
    const html = await c.renderToString(EdgeConnector, { props: { ...o, snug: true } });
    expect(count(html, /class="finger"/g)).toBe(all - 2);
    expect(html).toContain('class="keyslot"');
  });
});

describe('Figure', () => {
  it('renders a wide drawing and, when given, a narrow one', async () => {
    const html = await c.renderToString(Figure, {
      props: { label: 'A test board', wide: [1000, 740], narrow: [360, 900] },
      slots: { wide: '<rect class="w"/>', narrow: '<rect class="n"/>' },
    });
    expect(html).toContain('viewBox="0 0 1000 740"');
    expect(html).toContain('viewBox="0 0 360 900"');
    expect(html).toContain('aria-label="A test board"');
    expect(html).toContain('class="w"');
    expect(html).toContain('class="n"');
  });
});

describe('Ghost', () => {
  it('is a blurred link to its section', async () => {
    const html = await c.renderToString(Ghost, { props: { kind: 'ram', x: 0, y: 0, w: 400, h: 66 } });
    const a = html.match(/<a[^>]*>/)![0];
    expect(a).toContain('class="brd"');
    expect(a).toContain('href="/skills"');
    expect(html).toContain('RAM · SKILLS');
  });
});

// ---- Review Focus 1: real content, however long, stays inside its chip ----
import NicCard from '../../src/components/parts/NicCard.astro';
import RoleChip from '../../src/components/parts/RoleChip.astro';
import VramChip from '../../src/components/parts/VramChip.astro';
import profileFile from '../../src/data/api/v1/profile.json';

const LONG = 'Abcdefghij Klmnopqrst Uvwxyzabcd Efghijklmn';   // 43 characters
/** every <text> as { size, text } */
const texts = (html: string) => [...html.matchAll(/<text[^>]*font-size="([\d.]+)"[^>]*>([^<]*)<\/text>/g)]
  .map((m) => ({ size: Number(m[1]), text: m[2].replace(/&amp;/g, '&') }));
const sizeOf = (html: string, t: string) => texts(html).find((x) => x.text.includes(t))!.size;

describe('lettering fits its part', () => {
  it('NicCard: a long email stays inside the controller', async () => {
    const email = 'firstname.lastname.backend@example-company.com';
    for (const [mode, room] of [['wide', 196], ['narrow', 206]] as const) {
      const html = await c.renderToString(NicCard, { props: { mode, profile: { ...profileFile, email } } });
      expect(sizeOf(html, email) * 0.56 * email.length, mode).toBeLessThanOrEqual(room);
    }
  });

  it('NicCard: a short email keeps its design size', async () => {
    const email = 'lee@lee.sh';
    const html = await c.renderToString(NicCard, { props: { mode: 'wide', profile: { ...profileFile, email } } });
    expect(sizeOf(html, email)).toBe(20);
  });

  const role = { id: 'r9', kind: 'NAND' as const, company: LONG, title: LONG, from: '2019', to: '2021', impact: 'word '.repeat(120).trim() };
  it('RoleChip: a long company and title wrap at a readable size, and the result stops inside the chip', async () => {
    const html = await c.renderToString(RoleChip, { props: { role, lit: 1, x: 0, y: 0, w: 226, h: 270 } });
    const room = 226 - 2 * 14;
    // the company is bold mixed case (.lt, measured ~0.45em a character); never below 16, wrapping instead
    const company = [...html.matchAll(/<text[^>]*font-size="([\d.]+)"[^>]*class="lt"[^>]*>([^<]*)</g)];
    expect(company.length).toBeGreaterThanOrEqual(1);
    for (const m of company) { expect(Number(m[1])).toBeGreaterThanOrEqual(16); expect(Number(m[1]) * 0.47 * m[2].length).toBeLessThanOrEqual(room); }
    // the title never drops below 15 units: at most two lines, each inside the chip
    const title = [...html.matchAll(/<text[^>]*font-size="([\d.]+)"[^>]*class="mk role-title"[^>]*>([^<]*)</g)];
    expect(title.length).toBeLessThanOrEqual(2);
    for (const m of title) { expect(Number(m[1])).toBe(15); expect(15 * 0.46 * m[2].length).toBeLessThanOrEqual(room); }
    const impact = [...html.matchAll(/<text[^>]*y="([\d.]+)"[^>]*class="mk"[^>]*>([^<]*)</g)];
    expect(impact.length).toBeGreaterThan(0);
    for (const m of impact) expect(Number(m[1])).toBeLessThanOrEqual(270 - 8);
  });

  it('VramChip: a long name and stack fit, and the result wraps at its readable size inside the chip', async () => {
    const project = { id: 'p9', name: LONG, stack: ['PostgreSQL', 'Elasticsearch', 'Kubernetes', 'Terraform'], problem: 'x', fix: 'y', result: `${LONG} ${LONG}` };
    const html = await c.renderToString(VramChip, { props: { project, index: 0, x: 0, y: 0, w: 420 } });
    const room = 420 - 32;
    expect(sizeOf(html, LONG) * 0.55 * LONG.length).toBeLessThanOrEqual(room);
    const stack = project.stack.join(' · ').toUpperCase();
    expect(sizeOf(html, stack) * 0.46 * stack.length).toBeLessThanOrEqual(room - 72);
    // every result line at 15 units, each inside the chip's width, and the chip tall enough for all of them
    const lines = [...html.matchAll(/<text[^>]*y="([\d.]+)"[^>]*font-size="([\d.]+)"[^>]*class="mk"[^>]*>([^<]*)</g)];
    expect(lines.length).toBeGreaterThan(1);
    const h = Number(html.match(/<rect[^>]*height="([\d.]+)"[^>]*class="body"/)![1]);
    for (const m of lines) {
      expect(Number(m[2])).toBe(15);
      expect(15 * 0.46 * m[3].length).toBeLessThanOrEqual(room);
      expect(Number(m[1])).toBeLessThanOrEqual(h - 8);
    }
  });
});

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

// ---- Skills page: a stick of seven chip sites, each skill its own icon chip ----
import Dimm from '../../src/components/parts/Dimm.astro';

describe('Dimm', () => {
  const loadNames = { 1: 'Familiar', 2: 'Proficient', 3: 'Expert' } as const;
  const seven = { id: 'B2', group: 'Infra', short: 'INFRA', chips: [
    { name: 'Docker', load: 2 }, { name: 'Kafka', load: 2 }, { name: 'Elasticsearch', load: 2 }, { name: 'Kubernetes', load: '[level]' },
    { name: 'Nginx', load: '[level]' }, { name: 'Ansible', load: '[level]' }, { name: 'PostgreSQL', load: 3 },
  ] } as const;
  const three = { id: 'A1', group: 'Languages', short: 'LANG', chips: [{ name: 'Python', load: 3 }, { name: 'C++', load: 1 }, { name: 'JavaScript', load: 1 }] } as const;
  const builds = [{ big: true, w: 700, h: 132 }, { big: false, w: 340, h: 200 }];
  const render = (module: unknown, b: (typeof builds)[number]) =>
    c.renderToString(Dimm, { props: { module, index: 3, x: 0, y: 0, ...b, loadNames } });

  for (const b of builds) describe(b.big ? 'wide' : 'narrow', () => {
    it('draws every skill as its own probe-able chip with its icon and its name in its own case', async () => {
      const html = await render(seven, b);
      expect(count(html, /tabindex="0"/g)).toBe(7);
      for (const ch of seven.chips) expect(html).toContain(`>${ch.name}</text>`);
      expect(html).toContain('href="#i-elasticsearch"');
      expect(html).toContain('href="#i-kubernetes"');
    });

    it('fits the longest name inside its chip', async () => {
      const html = await render(seven, b);
      const cw = Number(html.match(/<rect[^>]*width="([\d.]+)"[^>]*class="body"/)![1]);
      const size = Number(html.match(/font-size="([\d.]+)"[^>]*>Elasticsearch</)![1]);
      expect(size * 'Elasticsearch'.length * 0.52).toBeLessThanOrEqual(cw - 8);
      expect(size).toBeGreaterThanOrEqual(b.big ? 10 : 8.5);
    });

    it('a [level] placeholder names itself and fills no squares', async () => {
      const html = await render({ ...three, chips: [{ name: 'Flask', load: '[level]' }] }, b);
      expect(html).toContain('aria-label="Flask, Languages: [level]."');
      expect(count(html, /<rect[^>]*class="ink in"/g)).toBe(0);
      expect(count(html, /<rect[^>]*class="thin in"/g)).toBe(3);
    });

    it('a short stick\'s chips share its whole width, with no empty sites', async () => {
      const html = await render(three, b);
      expect(count(html, /tabindex="0"/g)).toBe(3);
      expect(count(html, /class="dash"/g)).toBe(0);
      const bodies = [...html.matchAll(/<rect x="([\d.]+)"[^>]*width="([\d.]+)"[^>]*class="body"/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const pad = b.big ? 16 : 8;
      expect(bodies[0][0]).toBeCloseTo(pad);
      expect(bodies[2][0] + bodies[2][1]).toBeCloseTo(b.w - pad);
    });
  });
});

// ---- Overview: the small sticks carry every skill as an icon ----
import BoardRam from '../../src/components/parts/board/BoardRam.astro';

describe('BoardRam', () => {
  const chips = ['DOCKER', 'KAFKA', 'ELASTICSEARCH', 'KUBERNETES', 'NGINX', 'ANSIBLE', 'GIT'];
  const render = (names: string[]) => c.renderToString(BoardRam, { props: { x: 0, y: 0, w: 256, sh: 38, gap: 10,
    sticks: [{ key: 'u2d', label: 'U2, RAM, Infra module', short: 'INFRA', chips: names }] } });

  it('draws all seven skills of a stick as icons, side by side inside the stick', async () => {
    const html = await render(chips);
    expect(count(html, /<use href="#i-/g)).toBe(7);
    const xs = [...html.matchAll(/<rect x="([\d.]+)"[^>]*width="([\d.]+)"[^>]*class="body"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(xs).toHaveLength(7);
    for (let i = 1; i < xs.length; i++) expect(xs[i][0]).toBeGreaterThanOrEqual(xs[i - 1][0] + xs[i - 1][1]);
    expect(xs.at(-1)![0] + xs.at(-1)![1]).toBeLessThanOrEqual(256 - 40);   // clear of the stick's short label
  });

  it('a three-skill stick keeps its three wide chips', async () => {
    const html = await render(chips.slice(0, 3));
    expect(count(html, /class="body"/g)).toBe(3);
    expect(html).not.toContain('FREE');
  });
});

// ---- Overview: the drive's company names read at one size, however long ----
import BoardSsd from '../../src/components/parts/board/BoardSsd.astro';

describe('BoardSsd', () => {
  const roles = [{ company: 'embedUR Systems', years: '2021' }, { company: 'Decathlon Technology UK', years: '2022–2024' }, { company: 'PrivateCircle', years: '2024–NOW' }];
  const builds = [{ w: 320, h: 110, min: 11 }, { w: 292, h: 80, min: 9.5 }];
  for (const b of builds) it(`${b.w}×${b.h}: every company at one size, large enough, inside its chip`, async () => {
    const html = await c.renderToString(BoardSsd, { props: { x: 0, y: 0, w: b.w, h: b.h, roles, label: 'U3' } });
    const names = [...html.matchAll(/font-size="([\d.]+)"[^>]*class="lt"[^>]*>([^<]+)</g)].map((m) => ({ size: Number(m[1]), t: m[2] }));
    expect(names.map((n) => n.t).join(' ')).toContain('DECATHLON');
    expect(new Set(names.map((n) => n.size)).size).toBe(1);
    expect(names[0].size).toBeGreaterThanOrEqual(b.min);
    const cw = Number(html.match(/<rect[^>]*width="([\d.]+)"[^>]*class="body"/)![1]);
    for (const n of names) expect(n.size * n.t.length * 0.6).toBeLessThanOrEqual(cw - 14 + 1e-6);
  });

  for (const b of builds) it(`${b.w}×${b.h}: every name starts at one height and every year sits on one line`, async () => {
    const html = await c.renderToString(BoardSsd, { props: { x: 0, y: 0, w: b.w, h: b.h, roles, label: 'U3' } });
    const texts = [...html.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*class="(lt|num yr)"[^>]*>([^<]+)</g)].map((m) => ({ x: m[1], y: Number(m[2]), cls: m[3], t: m[4] }));
    const firstLines = ['EMBEDUR', 'DECATHLON', 'PRIVATE'].map((t) => texts.find((x) => x.t === t)!.y);
    expect(new Set(firstLines).size).toBe(1);
    const years = texts.filter((x) => x.cls === 'num yr').map((x) => x.y);
    expect(years).toHaveLength(3);
    expect(new Set(years).size).toBe(1);
    // the block (first name line to the years) sits inside the chip
    expect(firstLines[0]).toBeGreaterThan(9);
    expect(years[0]).toBeLessThan(b.h - 9);
  });
});
