import {
  describe,
  expect,
  it
} from 'vitest';

import type { ValidCombination } from '../types';

import {
  getCombinationKey,
  getPossiblePerCell,
  groupByOperator
} from './valid-combinations';

const PRODUCT: ValidCombination = { operator: '×', values: [1, 6] };
const PRODUCT_REVERSED: ValidCombination = { operator: '×', values: [6, 1] };
const QUOTIENT: ValidCombination = { operator: '÷', values: [1, 6] };

describe('getCombinationKey', () => {
  it('is the same for equal combinations', () => {
    expect(getCombinationKey({ ...PRODUCT, values: [...PRODUCT.values] })).toBe(getCombinationKey(PRODUCT));
  });

  it('differs by the order of the values and by the operator', () => {
    expect(new Set([PRODUCT, PRODUCT_REVERSED, QUOTIENT].map(getCombinationKey)).size).toBe(3);
  });
});

describe('getPossiblePerCell', () => {
  it('collects the values of each cell', () => {
    const combinations: ValidCombination[] = [PRODUCT, { operator: '×', values: [2, 3] }, QUOTIENT];
    expect(getPossiblePerCell(combinations, 2)).toEqual([new Set([1, 2]), new Set([3, 6])]);
  });

  it('returns an empty set per cell for no combinations', () => {
    expect(getPossiblePerCell([], 2)).toEqual([new Set(), new Set()]);
  });
});

describe('groupByOperator', () => {
  it('keeps the order of the operators and of their combinations', () => {
    expect([...groupByOperator([PRODUCT, QUOTIENT, PRODUCT_REVERSED])]).toEqual([
      ['×', [PRODUCT, PRODUCT_REVERSED]],
      ['÷', [QUOTIENT]]
    ]);
  });
});
