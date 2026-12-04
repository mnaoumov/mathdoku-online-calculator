import type {
  Combination,
  DigitSet
} from '../types';

/** Digits that appear in every combination, as often as they appear in all of them, in ascending order. */
export function getCommonDigits(combinations: readonly Combination[]): number[] {
  const [first, ...rest] = combinations;
  if (!first) {
    return [];
  }

  return rest.reduce<number[]>(intersect, sortDigits(first));
}

/** The same for combinations with the same digits, in any order. */
export function getDigitSetKey(combination: Combination): string {
  return sortDigits(combination).join(',');
}

/** Each digit set once (repeats kept), in ascending order, with the number of placements it has. */
export function groupByDigitSet(combinations: readonly Combination[]): DigitSet[] {
  const placementCounts = new Map<string, DigitSet>();

  for (const combination of combinations) {
    const digits = sortDigits(combination);
    const key = getDigitSetKey(digits);
    const placementCount = (placementCounts.get(key)?.placementCount ?? 0) + 1;
    placementCounts.set(key, { digits, placementCount });
  }

  return [...placementCounts.values()].sort((a, b) => compareDigits(a.digits, b.digits));
}

function compareDigits(a: Combination, b: Combination): number {
  for (const [idx, digit] of a.entries()) {
    const difference = digit - (b[idx] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }

  return 0;
}

function intersect(digits: readonly number[], combination: Combination): number[] {
  const remaining = [...combination];

  return digits.filter((digit) => {
    const idx = remaining.indexOf(digit);
    if (idx === -1) {
      return false;
    }

    remaining.splice(idx, 1);
    return true;
  });
}

function sortDigits(combination: Combination): number[] {
  return [...combination].sort((a, b) => a - b);
}
