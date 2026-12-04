// A bus: lanes following one route of straight runs, each corner cut at 45°. Every lane sits a fixed distance from the
// route (offset), and its corner cut grows on the outside of a turn and shrinks on the inside by (2 − √2) × offset, which
// keeps the lanes exactly as far apart on the diagonal as on the straights: a bus, not a fan of lines.
import type { Pt } from './path';

const K = 2 - Math.SQRT2;

/**
 * route: axis-aligned points (each run horizontal or vertical); offsets: each lane's signed distance from the route,
 * positive to the left of travel (on screen, y down); cut: the 45° cut at the route itself.
 * The first and last runs keep their direction, so lanes leave and land square, `offset` apart.
 */
export function bundle(route: Pt[], offsets: number[], cut: number): Pt[][] {
  const dir = route.slice(1).map((p, i): Pt => [Math.sign(p[0] - route[i][0]), Math.sign(p[1] - route[i][1])]);
  const left = (v: Pt): Pt => [v[1], -v[0]];
  return offsets.map((o) => {
    const n0 = left(dir[0]), nl = left(dir[dir.length - 1]), end = route[route.length - 1];
    const pts: Pt[] = [[route[0][0] + o * n0[0], route[0][1] + o * n0[1]]];
    for (let i = 1; i < route.length - 1; i++) {
      const a = dir[i - 1], b = dir[i], na = left(a), nb = left(b);
      const corner: Pt = [route[i][0] + o * (na[0] + nb[0]), route[i][1] + o * (na[1] + nb[1])];
      // a right turn on screen (cross > 0) has its outside on the left, where offsets are positive
      const c = cut + K * (a[0] * b[1] - a[1] * b[0] > 0 ? o : -o);
      pts.push([corner[0] - c * a[0], corner[1] - c * a[1]], [corner[0] + c * b[0], corner[1] + c * b[1]]);
    }
    pts.push([end[0] + o * nl[0], end[1] + o * nl[1]]);
    return pts;
  });
}
