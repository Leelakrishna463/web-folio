import { describe, it, expect } from 'vitest';
import { iconFor } from '../../src/lib/icons';
import skills from '../../src/data/api/v1/skills.json';

describe('icons', () => {
  it('every skill on the RAM has an icon', () => {
    const missing = skills.modules.flatMap((m) => m.chips.map((c) => c.name)).filter((n) => !iconFor(n));
    expect(missing).toEqual([]);
  });
});
