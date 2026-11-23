// The lettering on a Projects memory chip, worked out once so the page can size every chip to the longest result.
// The result wraps at one readable size instead of shrinking onto a single line.
import { wrap, clip } from './text';
import type { Project } from './schema';

/** sizes in drawing units; widths per character are Archivo as measured, with headroom (see lib/role-chip.ts) */
export const VC = { LABEL: 12, NAME: 21, NAME_NARROW: 18, BODY: 15, BODY_EM: 0.46, LH: 20, PAD: 16 } as const;

/** the result's lines for a chip whose lettering runs `room` units wide */
export const resultLines = (p: Project, room: number, max = 4) => clip(wrap(`→ ${p.result}`, Math.floor(room / (VC.BODY * VC.BODY_EM))), max);

/** rows from the chip's top edge: the slot/stack line, the name, the result's first line; and the height for n lines */
export const VROWS = { label: 26, name: 56, body: 84 } as const;
export const vramHeight = (lines: number) => VROWS.body + (lines - 1) * VC.LH + 18;

/** a project's repo, when it is a real address (never a [bracketed] placeholder) */
export const repoOf = (p: Project) => (p.repo?.startsWith('http') ? p.repo : undefined);
/** the GitHub icon at the end of a chip's name row, as large as fits between the stack line and the result: size, centre */
export const ICON = 36;
export const iconAt = (x: number, y: number, w: number) => ({ cx: x + w - VC.PAD - ICON / 2, cy: y + VROWS.name - 6 });

/** the wide card's chips stand in a row, each lettered down its centre line: icon, name, stack, rule, result */
export const COL = { icon: 34, name: 76, stack: 97, rule: 110, body: 134 } as const;
export const columnLines = (p: Project, room: number) => clip(wrap(p.result, Math.floor(room / (VC.BODY * VC.BODY_EM))), 5);
export const columnHeight = (lines: number) => COL.body + (lines - 1) * VC.LH + 20;
