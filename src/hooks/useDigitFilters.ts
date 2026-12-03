import {
  useCallback,
  useMemo,
  useState
} from 'react';

import type { CageShape } from '../types';

import { cellKey } from '../utils/adjacency';

interface UseDigitFiltersReturn {
  clearFilters: () => void;
  excludedPerCell: readonly ReadonlySet<number>[];
  forgetCell: (key: string) => void;
  hasFilters: boolean;
  requiredDigits: ReadonlySet<number>;
  toggleExcluded: (key: string, digit: number) => void;
  toggleRequired: (digit: number) => void;
}

const NO_DIGITS: ReadonlySet<number> = new Set();

/**
 * Keeps the digit filters. Exclusions are stored by cell key, not by position in the cage, because positions shift
 * when a cell is removed. Digits above the grid size are kept but not applied, so they return if the grid grows again.
 */
export function useDigitFilters(shape: CageShape, gridSize: number): UseDigitFiltersReturn {
  const [excludedByCell, setExcludedByCell] = useState<ReadonlyMap<string, ReadonlySet<number>>>(() => new Map());
  const [allRequiredDigits, setAllRequiredDigits] = useState(NO_DIGITS);

  const excludedPerCell = useMemo(
    () => shape.map((cell) => keepUpTo(excludedByCell.get(cellKey(cell)) ?? NO_DIGITS, gridSize)),
    [excludedByCell, gridSize, shape]
  );

  const requiredDigits = useMemo(() => keepUpTo(allRequiredDigits, gridSize), [allRequiredDigits, gridSize]);

  const toggleExcluded = useCallback((key: string, digit: number) => {
    setExcludedByCell((prev) => new Map(prev).set(key, toggle(prev.get(key) ?? NO_DIGITS, digit)));
  }, []);

  const toggleRequired = useCallback((digit: number) => {
    setAllRequiredDigits((prev) => toggle(prev, digit));
  }, []);

  const forgetCell = useCallback((key: string) => {
    setExcludedByCell((prev) => {
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setExcludedByCell(new Map());
    setAllRequiredDigits(NO_DIGITS);
  }, []);

  return {
    clearFilters,
    excludedPerCell,
    forgetCell,
    hasFilters: requiredDigits.size > 0 || excludedPerCell.some((digits) => digits.size > 0),
    requiredDigits,
    toggleExcluded,
    toggleRequired
  };
}

function keepUpTo(digits: ReadonlySet<number>, max: number): ReadonlySet<number> {
  return new Set([...digits].filter((digit) => digit <= max));
}

function toggle(digits: ReadonlySet<number>, digit: number): ReadonlySet<number> {
  const next = new Set(digits);
  if (!next.delete(digit)) {
    next.add(digit);
  }
  return next;
}
