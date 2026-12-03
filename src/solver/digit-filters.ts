import type {
  Combination,
  SolverInput
} from '../types';

export type DigitFilters = Pick<SolverInput, 'excludedPerCell' | 'requiredDigits'>;

export function filterByDigits(
  combinations: readonly Combination[],
  { excludedPerCell = [], requiredDigits = new Set() }: DigitFilters
): Combination[] {
  return combinations.filter((combo) =>
    combo.every((value, idx) => !excludedPerCell[idx]?.has(value))
    && [...requiredDigits].every((digit) => combo.includes(digit))
  );
}
