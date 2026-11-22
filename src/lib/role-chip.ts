// The lettering on an Experience chip, worked out once so the page can lay every chip on one grid: the company names
// share a size and a baseline, and the titles, rules and results each start at one height across the drive.
import { wrap, clip } from './text';
import type { Role } from './schema';

/** sizes in drawing units. Widths per character are Archivo as measured in the browser, with headroom: a long bold .lt
 *  company averages 0.45em a character ("Decathlon Technology UK"; short names run wider, but they are short), the .mk
 *  title and result 0.40–0.43em. */
export const RC = { CO: 22, CO_EM: 0.47, TITLE: 15, TITLE_EM: 0.46, BODY: 15.5, BODY_EM: 0.46, LH: 20, PAD: 14 } as const;

/** a number keeps its unit on the same line ("5 s", "20 min"): a no-break space, which wrap() never breaks at */
const keepUnits = (s: string) => s.replace(/(\d) (?=(?:s|ms|min|h)\b)/g, '$1\u00a0');

export interface ChipText { company: string[]; title: string[]; body: string[] }

/** a role's lines for a chip whose lettering runs `room` units wide, the result held to `maxBody` lines */
export function chipText(r: Role, room: number, maxBody = 5, coSize: number = RC.CO): ChipText {
  const company = clip(wrap(r.company, Math.floor(room / (coSize * RC.CO_EM))), 2);
  const title = clip(wrap(r.title, Math.floor(room / (RC.TITLE * RC.TITLE_EM))), 2);
  const body = clip(wrap(keepUnits(r.impact), Math.floor(room / (RC.BODY * RC.BODY_EM))), maxBody);
  return { company, title, body };
}

/** one size for every company: the largest at which the longest name still fits on one line, down to 16; below that
 *  the names keep 16 and the longest wraps */
export const companySize = (roles: Role[], room: number) =>
  Math.max(16, Math.floor(Math.min(RC.CO, ...roles.map((r) => room / (r.company.length * RC.CO_EM))) * 2) / 2);

/** the shared rows: the company size, how many lines the tallest company and title take, and the longest result */
export interface ChipGrid { coSize: number; coRows: number; titleRows: number; bodyRows: number }
export function gridOf(roles: Role[], room: number): ChipGrid {
  const coSize = companySize(roles, room), texts = roles.map((r) => chipText(r, room, 5, coSize));
  return {
    coSize,
    coRows: Math.max(...texts.map((t) => t.company.length)),
    titleRows: Math.max(...texts.map((t) => t.title.length)),
    bodyRows: Math.max(...texts.map((t) => t.body.length)),
  };
}

/** where each row sits, measured from the chip's top edge */
export function rows(g: ChipGrid) {
  const coLast = 44 + (g.coRows - 1) * (g.coSize + 3);        // every company's last line sits on this baseline
  const title = coLast + 24;
  const rule = title + (g.titleRows - 1) * (RC.TITLE + 4) + 13;
  const body = rule + 23;
  const height = body + (g.bodyRows - 1) * RC.LH + 18;
  return { coLast, title, rule, body, height };
}
