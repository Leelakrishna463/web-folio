// Laptops: the details pane. The intro column's pane shows the page's intro until a part is probed (hover, focus, tap
// or the cycle); then that part's details take its place, in the same frame, and the intro comes back when the probe
// ends. A hover that ends waits a moment first, so sliding from one part to the next never flashes the intro. The
// pointer inside the pane keeps whatever is up, so it can be read or scrolled; focus moving into the intro brings the
// intro back at once, so a faded-out button is never the one focused. Returns a stop, run before the next page boots.
import { detailFor } from './detail';
import type { Probe, ProbeEvent } from './probe';

export const PANE_MODE = '(min-width: 900px) and (pointer: fine)';
const GRACE = 150;

export function initPane(probe: Probe, keys: string[], root: ParentNode = document): () => void {
  const pane = root.querySelector<HTMLElement>('[data-pane]');
  const intro = pane?.querySelector<HTMLElement>('[data-pane-intro]');
  const part = pane?.querySelector<HTMLElement>('[data-pane-part]');
  const dots = pane?.querySelector<HTMLElement>('[data-pane-dots]');
  if (!pane || !intro || !part || !dots || !matchMedia(PANE_MODE).matches) return () => {};
  dots.replaceChildren(...[null, ...keys].map(() => document.createElement('i')));
  const off = new AbortController(), signal = off.signal;
  let grace = 0, last: string | null = null;

  function page(key: string | null) {
    const f = key == null ? null : detailFor(key);
    if (f) part!.replaceChildren(f);
    const showPart = f != null;
    intro!.classList.toggle('on', !showPart);
    part!.classList.toggle('on', showPart);
    pane!.dataset.page = showPart ? 'part' : 'intro';
    const at = showPart ? keys.indexOf(key!) + 1 : 0;
    [...dots!.children].forEach((d, i) => d.classList.toggle('on', i === at));
  }
  page(null);

  probe.svg.addEventListener('probe', (e) => {
    const { key, source } = (e as ProbeEvent).detail;
    clearTimeout(grace); grace = 0;
    if (key != null) { last = key; page(key); return; }
    if (source === 'hover') grace = window.setTimeout(() => { grace = 0; page(null); }, GRACE);
    else page(null);
  }, { signal });
  // reaching the pane while a hover's grace runs keeps that part up (and lit); leaving the pane lets it go
  pane.addEventListener('pointerenter', () => { if (grace) { clearTimeout(grace); grace = 0; probe.show(last, 'hover'); } }, { signal });
  pane.addEventListener('pointerleave', () => probe.show(probe.pinned, 'hover'), { signal });
  intro.addEventListener('focusin', () => probe.show(null, 'key'), { signal });
  return () => { off.abort(); clearTimeout(grace); };
}
