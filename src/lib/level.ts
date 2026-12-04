// A skill's level: 1 (Familiar) to 3 (Expert), or the "[level]" placeholder Lee has not filled in yet. Every place
// that draws or names a level goes through these two, so a placeholder reads the same everywhere.
export type Load = 1 | 2 | 3 | '[level]';

/** How many of the three level squares are filled; a placeholder fills none. */
export const filled = (l: Load): 0 | 1 | 2 | 3 => (typeof l === 'number' ? l : 0);

/** The level in plain words, from the data's legend; a placeholder keeps its own text. */
export const levelName = (l: Load, legend: Record<1 | 2 | 3, string>): string => (typeof l === 'number' ? legend[l] : l);
