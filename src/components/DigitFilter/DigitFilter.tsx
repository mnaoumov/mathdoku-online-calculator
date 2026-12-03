import type { ReactElement } from 'react';

import type { CageShape } from '../../types';

import { cellKey } from '../../utils/adjacency';
import './DigitFilter.css';

interface DigitFilterProps {
  excludedPerCell: readonly ReadonlySet<number>[];
  gridSize: number;
  hasFilters: boolean;
  onClear: () => void;
  onToggleExcluded: (key: string, digit: number) => void;
  onToggleRequired: (digit: number) => void;
  requiredDigits: ReadonlySet<number>;
  shape: CageShape;
}

interface DigitRowProps {
  activeDigits: ReadonlySet<number>;
  getDigitLabel: (digit: number) => string;
  gridSize: number;
  kind: 'excluded' | 'required';
  onToggle: (digit: number) => void;
}

export function DigitFilter({
  excludedPerCell,
  gridSize,
  hasFilters,
  onClear,
  onToggleExcluded,
  onToggleRequired,
  requiredDigits,
  shape
}: DigitFilterProps): ReactElement {
  return (
    <div className="digit-filter">
      <div className="digit-filter__header">
        <h3 className="digit-filter__title">The cage must contain</h3>
        {hasFilters && (
          <button
            className="digit-filter__clear-btn"
            onClick={onClear}
            type="button"
          >
            Clear filters
          </button>
        )}
      </div>
      <DigitRow
        activeDigits={requiredDigits}
        getDigitLabel={(digit) => `Require ${String(digit)} in the cage`}
        gridSize={gridSize}
        kind="required"
        onToggle={onToggleRequired}
      />

      <h3 className="digit-filter__title">Exclude from a cell</h3>
      {shape.map((cell, idx) => {
        const key = cellKey(cell);
        const position = String(idx + 1);
        return (
          <div className="digit-filter__cell" key={key}>
            <span className="digit-filter__cell-label">{position}</span>
            <DigitRow
              activeDigits={excludedPerCell[idx] ?? new Set()}
              getDigitLabel={(digit) => `Exclude ${String(digit)} from cell ${position}`}
              gridSize={gridSize}
              kind="excluded"
              onToggle={(digit) => {
                onToggleExcluded(key, digit);
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

function DigitRow({
  activeDigits,
  getDigitLabel,
  gridSize,
  kind,
  onToggle
}: DigitRowProps): ReactElement {
  const digits = Array.from({ length: gridSize }, (_, i) => i + 1);

  return (
    <div className="digit-filter__digits">
      {digits.map((digit) => (
        <button
          aria-label={getDigitLabel(digit)}
          aria-pressed={activeDigits.has(digit)}
          className={`digit-filter__digit ${activeDigits.has(digit) ? `digit-filter__digit--${kind}` : ''}`}
          key={digit}
          onClick={() => {
            onToggle(digit);
          }}
          type="button"
        >
          {digit}
        </button>
      ))}
    </div>
  );
}
