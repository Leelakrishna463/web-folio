// What a probe-able part says, for the details pane, the phone panel and the screen-reader list. Every part reads the
// same way: tag (where it sits on the board), title (its real name), meta (one line: role · dates, stack, level…),
// then rows. In text, **marked** runs (numbers, results) are picked out and never split across lines.
import type { Load } from './level';
export type Row =
  | { text: string }                     // a paragraph
  | { list: string[] }                   // results, one per line
  | { small: string }                    // a section label (Problem, What I did, Result)
  | { load: Load; text: string }         // a skill level: three squares and its name
  | { act: string };                     // what clicking the part does
export interface Detail { key: string; title: string; tag?: string; meta?: string; rows: Row[] }

/** Text split into plain and **picked-out** runs. */
export const runs = (s: string): { t: string; b: boolean }[] =>
  s.split(/\*\*(.+?)\*\*/).map((t, i) => ({ t, b: i % 2 === 1 })).filter((r) => r.t);

/** Text without its ** marks. */
export const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1');

/** The facts a part states, in plain words (actions such as "Click to open" left out). */
export function plainText(d: Detail): string {
  const body = d.rows.flatMap((r) => ('act' in r ? [] : 'list' in r ? r.list : 'small' in r ? [`${r.small}:`] : [r.text]));
  return `${d.title}${d.tag ? ` (${d.tag})` : ''}${d.meta ? `, ${d.meta}` : ''}: ${body.map(plain).join(' ')}`;
}
