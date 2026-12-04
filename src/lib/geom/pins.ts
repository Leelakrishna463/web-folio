// Where a Chip (components/svg/Chip.astro) puts its pins along an edge, so a net can land square on one.

/** how many pins a Chip puts along an edge of this span */
export const pinCount = (span: number, pitch: number) => Math.max(2, Math.floor((span - 10) / pitch));

/** the position of pin k along an edge that starts at `start` and runs `span`: centred, `pitch` apart */
export const pinAt = (start: number, span: number, pitch: number, k: number) =>
  start + (span - (pinCount(span, pitch) - 1) * pitch) / 2 + k * pitch;

/** the n pins at the middle of an edge */
export const middlePins = (start: number, span: number, pitch: number, n: number) =>
  Array.from({ length: n }, (_, i) => pinAt(start, span, pitch, Math.floor((pinCount(span, pitch) - n) / 2) + i));
