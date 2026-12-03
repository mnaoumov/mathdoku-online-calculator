import {
  describe,
  expect,
  it
} from 'vitest';

import { filterByDigits } from './digit-filters';

const COMBINATIONS = [[1, 4, 1], [1, 2, 3], [3, 2, 1], [4, 1, 1]];

describe('filterByDigits', () => {
  it('keeps every combination when there are no filters', () => {
    expect(filterByDigits(COMBINATIONS, {})).toEqual(COMBINATIONS);
  });

  it('excludes a value from one cell only', () => {
    const result = filterByDigits(COMBINATIONS, { excludedPerCell: [new Set([1]), new Set(), new Set()] });
    expect(result).toEqual([[3, 2, 1], [4, 1, 1]]);
  });

  it('excludes different values from different cells', () => {
    const result = filterByDigits(COMBINATIONS, { excludedPerCell: [new Set([4]), new Set([4]), new Set([3])] });
    expect(result).toEqual([[3, 2, 1]]);
  });

  it('requires a digit anywhere in the cage', () => {
    const result = filterByDigits(COMBINATIONS, { requiredDigits: new Set([4]) });
    expect(result).toEqual([[1, 4, 1], [4, 1, 1]]);
  });

  it('requires every required digit', () => {
    const result = filterByDigits(COMBINATIONS, { requiredDigits: new Set([1, 2, 3]) });
    expect(result).toEqual([[1, 2, 3], [3, 2, 1]]);
  });

  it('applies both filters together', () => {
    const result = filterByDigits(COMBINATIONS, {
      excludedPerCell: [new Set([4])],
      requiredDigits: new Set([4])
    });
    expect(result).toEqual([[1, 4, 1]]);
  });
});
