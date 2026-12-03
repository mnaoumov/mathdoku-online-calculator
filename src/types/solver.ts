import type {
  CageShape,
  GridSize
} from './grid';
import type {
  Operator,
  OperatorOrUnknown
} from './operator';

export type Combination = readonly number[];

export interface DigitSet {
  /** Digits in ascending order, repeats kept. */
  readonly digits: Combination;
  /** Number of combinations that place these digits in the cage. */
  readonly placementCount: number;
}

export interface SolverInput {
  /** Digits each cell must not hold, in shape order. */
  readonly excludedPerCell?: readonly ReadonlySet<number>[];
  readonly gridSize: GridSize;
  readonly operator: OperatorOrUnknown;
  /** Digits that must each appear at least once in the cage. */
  readonly requiredDigits?: ReadonlySet<number>;
  readonly shape: CageShape;
  readonly target: number;
}

export interface SolverResult {
  readonly combinations: readonly ValidCombination[];
  readonly elapsedMs: number;
  readonly possiblePerCell: readonly ReadonlySet<number>[];
  readonly totalCount: number;
}

export interface ValidCombination {
  readonly operator: Operator;
  readonly values: Combination;
}
