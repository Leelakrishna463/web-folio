// How a RAM stick on the Skills page lays out its chips: they always fill the stick, so it never shows an empty site.

/** chips per row: one row on the wide board; on a phone up to three a row, a longer stick split into two */
export const rowsFor = (n: number, big: boolean): number[] =>
  big || n <= 3 ? [n] : [Math.floor(n / 2), Math.ceil(n / 2)];

/** the space between a narrow stick's two rows, so their pins stay clear of each other */
export const ROW_GAP = 12;

/** a narrow stick's height, one row or two: 10 above, 69 a row, the gap between rows, 30 for the foot */
export const narrowHeight = (n: number) => {
  const rows = rowsFor(n, false).length;
  return 10 + rows * 69 + (rows - 1) * ROW_GAP + 30;
};
