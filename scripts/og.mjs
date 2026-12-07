// Draws the social preview card (public/og.png, 1200×630) in the site's own look: amber line-work on the near-black
// ground, Archivo lettering, and the CPU whose three buses carry "LEE" in ASCII, one bit per lane (lit = 1).
// Name and headline come from the API data, so the card follows the site. Run: npm run og
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const profile = JSON.parse(readFileSync(at('src/data/api/v1/profile.json'), 'utf8'));
const font = readFileSync(at('public/fonts/archivo-latin.woff2')).toString('base64');
const site = new URL(readFileSync(at('astro.config.mjs'), 'utf8').match(/site:\s*'([^']+)'/)[1]).host;
const [first, ...rest] = profile.fullName.split(' ');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- the CPU and its buses ----
const W = 1200, H = 630, CX = 935, CY = 330, PK = 250, P = 20, N = 8;   // package side, lane pitch, lanes per bus
const x0 = CX - PK / 2, y0 = CY - PK / 2, x1 = CX + PK / 2, y1 = CY + PK / 2;
const lane = (i) => (i - (N - 1) / 2) * P;                              // lane i's offset from the side's centre
const bits = (ch) => ch.charCodeAt(0).toString(2).padStart(8, '0').split('').map(Number);
const T = Math.tan(Math.PI / 8);                                         // 45° bundles keep their pitch with this miter
const paths = [];
// top: up, then a 45° bend toward the top-right corner; carries 'L'
bits('L').forEach((b, i) => { const x = CX + lane(i), yb = y0 - 50 - (N - 1 - i) * P * T;
  paths.push([b, `M${x} ${y0 - 14}V${yb}L${x + yb + 10} -10`]); });
// right: straight off the edge; carries 'E'
bits('E').forEach((b, i) => { const y = CY + lane(i); paths.push([b, `M${x1 + 14} ${y}H${W + 10}`]); });
// bottom: down, then a 45° bend toward the bottom-left; carries 'E'
bits('E').forEach((b, i) => { const x = CX + lane(i), yb = y1 + 46 + i * P * T;
  paths.push([b, `M${x} ${y1 + 14}V${yb}L${x - (H + 10 - yb)} ${H + 10}`]); });
const pins = [];
for (let i = 0; i < N; i++) {
  const o = lane(i);
  pins.push(`M${CX + o} ${y0}v-14`, `M${CX + o} ${y1}v14`, `M${x1} ${CY + o}h14`, `M${x0} ${CY + o}h-14`);
}
const hex = (ch) => `0x${ch.charCodeAt(0).toString(16).toUpperCase()}`;

const svg = `
<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="${CX / W}" cy="${CY / H}" r=".55"><stop offset="0" stop-color="#ffb547" stop-opacity=".10"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
    <filter id="lit" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g fill="none" stroke-width="2.2" stroke-linecap="square">
    ${paths.filter(([b]) => !b).map(([, d]) => `<path d="${d}" stroke="var(--rule)"/>`).join('')}
    <g filter="url(#lit)">${paths.filter(([b]) => b).map(([, d]) => `<path d="${d}" stroke="var(--carrier)"/>`).join('')}</g>
    <path d="${pins.join('')}" stroke="var(--ink)"/>
  </g>
  <g fill="none" stroke="var(--ink)">
    <rect x="${x0}" y="${y0}" width="${PK}" height="${PK}" fill="var(--paper)" stroke-width="2.4" filter="url(#lit)"/>
    <rect x="${x0 + 26}" y="${y0 + 26}" width="${PK - 52}" height="${PK - 52}" fill="var(--shade)" stroke-width="1.6" stroke="var(--ink-2)"/>
    <circle cx="${x0 + 13}" cy="${y0 + 13}" r="4" fill="var(--ink)" stroke="none"/>
  </g>
  <text x="${CX}" y="${CY + 6}" text-anchor="middle" class="die">LEE</text>
  <text x="${CX}" y="${CY + 44}" text-anchor="middle" class="sub">SR BACKEND ENGINEER</text>
  <text x="${CX}" y="${CY + 64}" text-anchor="middle" class="sub">PYTHON · DJANGO · PGSQL</text>
  <text x="${CX + lane(N - 1) + 34}" y="${y0 - 62}" class="bit">${hex('L')} · L</text>
  <text x="${x1 + 26}" y="${CY + lane(0) - 14}" class="bit">${hex('E')} · E</text>
  <text x="${CX + lane(N - 1) + 18}" y="${y1 + 44}" class="bit">${hex('E')} · E</text>
</svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Archivo; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 900; font-stretch: 62% 125%; }
  :root { --neon: #ffb547; --ground: #060708; --paper: #0a0d10; --shade: #0d1114; --ink: var(--neon);
    --ink-2: color-mix(in oklab, var(--neon) 66%, #060708); --rule: color-mix(in oklab, var(--neon) 22%, #060708);
    --red: color-mix(in oklab, var(--neon) 40%, #fff); --hot: color-mix(in oklab, var(--neon) 35%, #fff);
    --carrier: color-mix(in oklab, var(--neon) 78%, var(--ground)); }
  * { margin: 0; box-sizing: border-box; }
  body { width: ${W}px; height: ${H}px; overflow: hidden; background: var(--ground); font-family: Archivo, sans-serif; color: var(--ink); position: relative; }
  svg { position: absolute; inset: 0; }
  .band { position: absolute; top: 0; left: 0; right: 0; height: 8px; background: var(--red); }
  .copy { position: absolute; left: 72px; top: 64px; bottom: 56px; width: 640px; display: flex; flex-direction: column; }
  .mark { font: 800 30px/1 Archivo; letter-spacing: -.01em; }
  .mark small { margin-left: 12px; font-size: 19px; font-weight: 500; color: var(--ink-2); letter-spacing: 0; }
  h1 { margin-top: auto; font-size: 104px; font-weight: 700; font-stretch: 88%; line-height: .94; letter-spacing: -.015em; color: var(--hot);
    text-shadow: 0 0 2px var(--neon), 0 0 22px color-mix(in oklab, var(--neon) 45%, transparent); }
  .status { display: inline-flex; align-self: flex-start; align-items: center; gap: 12px; margin-top: 28px; padding: 9px 16px 9px 13px;
    border: 1.5px solid var(--ink); font-size: 19px; font-weight: 600; color: var(--hot); }
  .status b { color: var(--ink); font-weight: 800; font-size: 15px; letter-spacing: .1em; }
  .status i { width: 12px; height: 12px; background: var(--ink); box-shadow: 0 0 10px var(--ink); }
  .head { margin-top: 22px; font-size: 27px; font-weight: 600; line-height: 1.3; max-width: 30ch; }
  .url { margin-top: auto; font-size: 21px; font-weight: 600; color: var(--ink-2); letter-spacing: .02em; }
  .die { font: 800 70px Archivo; font-stretch: 92%; fill: color-mix(in oklab, var(--neon) 55%, var(--shade)); letter-spacing: .02em; }
  .sub { font: 600 11.5px Archivo; fill: var(--ink-2); letter-spacing: .06em; }
  .bit { font: 600 13px Archivo; fill: var(--ink-2); letter-spacing: .08em; }
</style></head><body>
  ${svg}
  <div class="band"></div>
  <div class="copy">
    <div class="mark">${esc(profile.name)}<small>Senior Backend Engineer</small></div>
    <h1>${esc(first)}<br>${esc(rest.join(' '))}</h1>
    ${profile.status?.active ? `<div class="status"><i></i><b>ACTIVE</b>${esc(profile.status.text)}</div>` : ''}
    <p class="head">${esc(profile.headline)}</p>
    <p class="url">${esc(site)}</p>
  </div>
</body></html>`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? {} : { channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: at('public/og.png') });
await browser.close();
console.log(`public/og.png (${W}×${H}) for ${site}`);
