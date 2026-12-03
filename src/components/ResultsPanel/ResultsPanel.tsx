import type { ReactElement } from 'react';

import { useState } from 'react';

import type {
  Operator,
  SolverResult,
  ValidCombination
} from '../../types';

import {
  getCommonDigits,
  groupByDigitSet
} from '../../solver';
import { OPERATOR_SYMBOLS } from '../../types';
import './ResultsPanel.css';

type CombinationView = 'digitSets' | 'placements';

interface ResultsPanelProps {
  cageSize: number;
  isComputing: boolean;
  result: null | SolverResult;
}

const COMBINATION_VIEWS: readonly CombinationView[] = ['placements', 'digitSets'];

const VIEW_LABELS: Readonly<Record<CombinationView, string>> = {
  digitSets: 'Digit sets',
  placements: 'Placements'
};

export function ResultsPanel({ cageSize, isComputing, result }: ResultsPanelProps): null | ReactElement {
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

  return (
    <div className="results-panel">
      <div className="results-panel__summary">
        <span className="results-panel__count">
          {result.totalCount} combination{result.totalCount === 1 ? '' : 's'} found
        </span>
        <span className="results-panel__time">
          {result.elapsedMs.toFixed(1)}ms
        </span>
      </div>

      {result.totalCount > 0 && (
        <>
          <CellValueSummary possiblePerCell={result.possiblePerCell} />
          <CommonDigits combinations={result.combinations} />
          <ViewSwitch onChange={setView} view={view} />
          <CombinationList combinations={result.combinations} view={view} />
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
              {[...values].sort((a, b) => a - b).join(', ')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CombinationCard({
  placementCount,
  values
}: {
  placementCount?: number;
  values: readonly number[];
}): ReactElement {
  return (
    <div className="combination-card">
      {values.map((v, idx) => (
        <span className="combination-card__value" key={idx}>
          {v}
        </span>
      ))}
      {placementCount !== undefined && (
        <span className="combination-card__placements">
          {placementCount} placement{placementCount === 1 ? '' : 's'}
        </span>
      )}
    </div>
  );
}

function CombinationList({
  combinations,
  view
}: {
  combinations: readonly ValidCombination[];
  view: CombinationView;
}): ReactElement {
  // Group by operator
  const grouped = new Map<Operator, ValidCombination[]>();
  for (const combo of combinations) {
    const existing = grouped.get(combo.operator);
    if (existing) {
      existing.push(combo);
    } else {
      grouped.set(combo.operator, [combo]);
    }
  }

  const groups = [...grouped.entries()];
  const CombinationItems = view === 'digitSets' ? DigitSetItems : PlacementItems;

  return (
    <div className="combination-list">
      {groups.map(([op, combos]) => (
        <div className="combination-list__group" key={op}>
          {groups.length > 1 && (
            <h4 className="combination-list__group-title">
              {OPERATOR_SYMBOLS[op]} ({combos.length})
            </h4>
          )}
          <div className="combination-list__items">
            <CombinationItems combinations={combos} />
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
}): null | ReactElement {
  const digits = getCommonDigits(combinations.map((combo) => combo.values));

  if (digits.length === 0) {
    return null;
  }

  return (
    <div className="common-digits">
      <h3 className="common-digits__title">Digits every combination needs</h3>
      <span className="common-digits__values">{digits.join(', ')}</span>
    </div>
  );
}

function DigitSetItems({ combinations }: { combinations: readonly ValidCombination[] }): ReactElement {
  const digitSets = groupByDigitSet(combinations.map((combo) => combo.values));

  return (
    <>
      {digitSets.map(({ digits, placementCount }) => <CombinationCard key={digits.join(',')} placementCount={placementCount} values={digits} />)}
    </>
  );
}

function PlacementItems({ combinations }: { combinations: readonly ValidCombination[] }): ReactElement {
  return <>{combinations.map((combo, idx) => <CombinationCard key={idx} values={combo.values} />)}</>;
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
