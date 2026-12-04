import type {
  Operator,
  ValidCombination
} from '../types';

/** Identifies a combination by its operator and values, so it can be found again in a new solver result. */
export function getCombinationKey({ operator, values }: ValidCombination): string {
  return `${operator}:${values.join(',')}`;
}

/** Values each cell can hold across the combinations, in shape order. */
export function getPossiblePerCell(combinations: readonly ValidCombination[], cageSize: number): Set<number>[] {
  const possiblePerCell = Array.from({ length: cageSize }, () => new Set<number>());

  for (const combo of combinations) {
    combo.values.forEach((v, idx) => {
      possiblePerCell[idx]?.add(v);
    });
  }

  return possiblePerCell;
}

/** Combinations of each operator, in the order the operators first appear. */
export function groupByOperator(combinations: readonly ValidCombination[]): Map<Operator, ValidCombination[]> {
  const grouped = new Map<Operator, ValidCombination[]>();

  for (const combo of combinations) {
    const existing = grouped.get(combo.operator);
    if (existing) {
      existing.push(combo);
    } else {
      grouped.set(combo.operator, [combo]);
    }
  }

  return grouped;
}
