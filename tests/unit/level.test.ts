import { describe, it, expect } from 'vitest';
import { filled, levelName } from '../../src/lib/level';

const legend = { 1: 'Familiar', 2: 'Proficient', 3: 'Expert' } as const;

describe('skill levels', () => {
  it('a numeric level fills that many squares', () => {
    expect(filled(3)).toBe(3);
    expect(filled(1)).toBe(1);
  });
  it('a [level] placeholder fills none', () => {
    expect(filled('[level]')).toBe(0);
  });
  it('names a level in plain words', () => {
    expect(levelName(2, legend)).toBe('Proficient');
  });
  it('keeps the placeholder as its own name', () => {
    expect(levelName('[level]', legend)).toBe('[level]');
  });
});
