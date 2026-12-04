import type { ReactElement } from 'react';

import { useState } from 'react';

import type {
  SolverResult,
  ValidCombination
} from '../../types';

import {
  getCombinationKey,
  getCommonDigits,
  getDigitSetKey,
  getPossiblePerCell,
  groupByDigitSet,
  groupByOperator
} from '../../solver';
import { OPERATOR_SYMBOLS } from '../../types';
import { formatCombination } from '../../utils/format';
import './ResultsPanel.css';

interface CombinationItemsProps {
  combinations: readonly ValidCombination[];
  crossedOut: ReadonlySet<string>;
  onCrossOut: (combinations: readonly ValidCombination[], isCrossedOut: boolean) => void;
}

type CombinationView = 'digitSets' | 'placements';

interface ResultsPanelProps {
  cageSize: number;
  crossedOut: ReadonlySet<string>;
  isComputing: boolean;
  onCrossOut: CombinationItemsProps['onCrossOut'];
  result: null | SolverResult;
}

const COMBINATION_VIEWS: readonly CombinationView[] = ['placements', 'digitSets'];

const VIEW_LABELS: Readonly<Record<CombinationView, string>> = {
  digitSets: 'Digit sets',
  placements: 'Placements'
};

export function ResultsPanel({ cageSize, crossedOut, isComputing, onCrossOut, result }: ResultsPanelProps): null | ReactElement {
  const [view, setView] = useState<CombinationView>('placements');

  if (cageSize === 0) {
    return (
      <div className="results-panel">
        <p className="results-panel__empty">
          Draw a cage shape above to see valid combinations.
        </p>
      </div>
    );
  }

  if (isComputing) {
    return (
      <div className="results-panel">
        <p className="results-panel__computing">Computing...</p>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const remaining = getRemaining(result.combinations, crossedOut);
  const crossedOutCount = result.totalCount - remaining.length;

  return (
    <div className="results-panel">
      <div className="results-panel__summary">
        <span className="results-panel__count">
          {remaining.length} combination{remaining.length === 1 ? '' : 's'} found{crossedOutCount > 0 && `, ${String(crossedOutCount)} crossed out`}
        </span>
        <span className="results-panel__time">
          {result.elapsedMs.toFixed(1)}ms
        </span>
      </div>

      {result.totalCount > 0 && (
        <>
          <CellValueSummary possiblePerCell={getPossiblePerCell(remaining, cageSize)} />
          <CommonDigits combinations={remaining} />
          <ViewSwitch onChange={setView} view={view} />
          <CombinationList combinations={result.combinations} crossedOut={crossedOut} onCrossOut={onCrossOut} view={view} />
        </>
      )}

      {result.totalCount === 0 && (
        <p className="results-panel__none">
          No valid combinations exist for these constraints.
        </p>
      )}
    </div>
  );
}

function CellValueSummary({
  possiblePerCell
}: {
  possiblePerCell: readonly ReadonlySet<number>[];
}): ReactElement {
  return (
    <div className="cell-summary">
      <h3 className="cell-summary__title">Possible values per cell</h3>
      <div className="cell-summary__grid">
        {possiblePerCell.map((values, idx) => (
          <div className="cell-summary__cell" key={idx}>
            <span className="cell-summary__cell-label">{idx + 1}</span>
            <span className="cell-summary__cell-values">
              {[...values].sort((a, b) => a - b).join(', ') || 'None'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CombinationCard({
  isCrossedOut,
  onToggle,
  placements = '',
  values
}: {
  isCrossedOut: boolean;
  onToggle: () => void;
  placements?: string;
  values: readonly number[];
}): ReactElement {
  return (
    <button
      aria-label={`Cross out ${formatCombination(values)}${placements && ` (${placements})`}`}
      aria-pressed={isCrossedOut}
      className={`combination-card ${isCrossedOut ? 'combination-card--crossed-out' : ''}`}
      onClick={onToggle}
      type="button"
    >
      {values.map((v, idx) => (
        <span className="combination-card__value" key={idx}>
          {v}
        </span>
      ))}
      {placements && <span className="combination-card__placements">{placements}</span>}
    </button>
  );
}

function CombinationList({
  combinations,
  crossedOut,
  onCrossOut,
  view
}: {
  view: CombinationView;
} & CombinationItemsProps): ReactElement {
  const groups = [...groupByOperator(combinations)];
  const CombinationItems = view === 'digitSets' ? DigitSetItems : PlacementItems;

  return (
    <div className="combination-list">
      {groups.map(([op, combos]) => (
        <div className="combination-list__group" key={op}>
          {groups.length > 1 && (
            <h4 className="combination-list__group-title">
              {OPERATOR_SYMBOLS[op]} ({getRemaining(combos, crossedOut).length})
            </h4>
          )}
          <div className="combination-list__items">
            <CombinationItems combinations={combos} crossedOut={crossedOut} onCrossOut={onCrossOut} />
          </div>
        </div>
      ))}
    </div>
  );
}

function CommonDigits({
  combinations
}: {
  combinations: readonly ValidCombination[];
}): ReactElement {
  const digits = getCommonDigits(combinations.map((combo) => combo.values));

  // Always shown, so the list below does not move when a combination is crossed out
  return (
    <div className="common-digits">
      <h3 className="common-digits__title">Digits every combination needs</h3>
      <span className="common-digits__values">{digits.join(', ') || 'None'}</span>
    </div>
  );
}

function DigitSetItems({ combinations, crossedOut, onCrossOut }: CombinationItemsProps): ReactElement {
  const digitSets = groupByDigitSet(combinations.map((combo) => combo.values));
  const remainingSets = groupByDigitSet(getRemaining(combinations, crossedOut).map((combo) => combo.values));
  const remainingCounts = new Map(remainingSets.map(({ digits, placementCount }) => [getDigitSetKey(digits), placementCount]));

  return (
    <>
      {digitSets.map(({ digits, placementCount }) => {
        const key = getDigitSetKey(digits);
        const remainingCount = remainingCounts.get(key) ?? 0;
        const isCrossedOut = remainingCount === 0;

        return (
          <CombinationCard
            isCrossedOut={isCrossedOut}
            key={key}
            onToggle={() => {
              onCrossOut(combinations.filter((combo) => getDigitSetKey(combo.values) === key), !isCrossedOut);
            }}
            placements={formatPlacements(remainingCount, placementCount)}
            values={digits}
          />
        );
      })}
    </>
  );
}

function formatPlacements(remainingCount: number, placementCount: number): string {
  const isPartlyCrossedOut = remainingCount > 0 && remainingCount < placementCount;
  const prefix = isPartlyCrossedOut ? `${String(remainingCount)} of ` : '';
  return `${prefix}${String(placementCount)} placement${placementCount === 1 ? '' : 's'}`;
}

function getRemaining(combinations: readonly ValidCombination[], crossedOut: ReadonlySet<string>): readonly ValidCombination[] {
  return combinations.filter((combo) => !crossedOut.has(getCombinationKey(combo)));
}

function PlacementItems({ combinations, crossedOut, onCrossOut }: CombinationItemsProps): ReactElement {
  return (
    <>
      {combinations.map((combo) => {
        const key = getCombinationKey(combo);
        const isCrossedOut = crossedOut.has(key);

        return (
          <CombinationCard
            isCrossedOut={isCrossedOut}
            key={key}
            onToggle={() => {
              onCrossOut([combo], !isCrossedOut);
            }}
            values={combo.values}
          />
        );
      })}
    </>
  );
}

function ViewSwitch({
  onChange,
  view
}: {
  onChange: (view: CombinationView) => void;
  view: CombinationView;
}): ReactElement {
  return (
    <div aria-label="Combination view" className="view-switch" role="group">
      {COMBINATION_VIEWS.map((option) => (
        <button
          aria-pressed={option === view}
          className={`view-switch__button ${option === view ? 'view-switch__button--active' : ''}`}
          key={option}
          onClick={() => {
            onChange(option);
          }}
          type="button"
        >
          {VIEW_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
