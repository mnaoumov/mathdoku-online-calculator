import {
  useCallback,
  useState
} from 'react';

import type { ValidCombination } from '../types';

import { getCombinationKey } from '../solver';

interface UseCrossedOutReturn {
  crossedOut: ReadonlySet<string>;
  setCrossedOut: (combinations: readonly ValidCombination[], isCrossedOut: boolean) => void;
}

const NONE: ReadonlySet<string> = new Set();

/** Keeps the keys of the crossed-out combinations, and clears them when the cage key changes. */
export function useCrossedOut(cageKey: string): UseCrossedOutReturn {
  const [crossedOut, setKeys] = useState(NONE);
  const [prevCageKey, setPrevCageKey] = useState(cageKey);

  if (cageKey !== prevCageKey) {
    setPrevCageKey(cageKey);
    setKeys(NONE);
  }

  const setCrossedOut = useCallback((combinations: readonly ValidCombination[], isCrossedOut: boolean) => {
    setKeys((prev) => {
      const next = new Set(prev);
      for (const key of combinations.map(getCombinationKey)) {
        if (isCrossedOut) {
          next.add(key);
        } else {
          next.delete(key);
        }
      }
      return next;
    });
  }, []);

  return { crossedOut, setCrossedOut };
}
