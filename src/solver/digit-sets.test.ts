import {
  describe,
  expect,
  it
} from 'vitest';

import {
  getCommonDigits,
  getDigitSetKey,
  groupByDigitSet
} from './digit-sets';

describe('groupByDigitSet', () => {
  it('returns nothing for no combinations', () => {
    expect(groupByDigitSet([])).toEqual([]);
  });

  it('lists each set once, in order, with its number of placements', () => {
    expect(groupByDigitSet([[4, 1, 1], [3, 2, 1], [1, 4, 1], [1, 2, 3], [2, 1, 3]])).toEqual([
      { digits: [1, 1, 4], placementCount: 2 },
      { digits: [1, 2, 3], placementCount: 3 }
    ]);
  });

  it('keeps sets apart when only the number of repeats differs', () => {
    expect(groupByDigitSet([[1, 2, 2], [1, 1, 2]])).toEqual([
      { digits: [1, 1, 2], placementCount: 1 },
      { digits: [1, 2, 2], placementCount: 1 }
    ]);
  });

  it('does not change the combinations', () => {
    const combination = [3, 1, 2];
    groupByDigitSet([combination]);
    expect(combination).toEqual([3, 1, 2]);
  });
});

describe('getDigitSetKey', () => {
  it('ignores the order but keeps the repeats', () => {
    expect(getDigitSetKey([2, 1, 1])).toBe(getDigitSetKey([1, 2, 1]));
    expect(getDigitSetKey([1, 2, 2])).not.toBe(getDigitSetKey([1, 1, 2]));
  });
});

describe('getCommonDigits', () => {
  it('returns nothing for no combinations', () => {
    expect(getCommonDigits([])).toEqual([]);
  });

  it('returns every digit of a single combination', () => {
    expect(getCommonDigits([[4, 1, 1]])).toEqual([1, 1, 4]);
  });

  it('keeps only the digits present in every combination', () => {
    expect(getCommonDigits([[1, 4, 5], [4, 2, 1], [6, 4, 1]])).toEqual([1, 4]);
  });

  it('repeats a digit only as often as every combination does', () => {
    expect(getCommonDigits([[1, 1, 4], [1, 5, 1]])).toEqual([1, 1]);
    expect(getCommonDigits([[1, 1, 4], [1, 2, 3]])).toEqual([1]);
  });

  it('returns nothing when no digit is shared', () => {
    expect(getCommonDigits([[1, 6], [2, 5]])).toEqual([]);
  });
});
