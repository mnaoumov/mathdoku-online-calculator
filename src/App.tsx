import type { ReactElement } from 'react';

import {
  useEffect,
  useState
} from 'react';

import type {
  GridSize,
  OperatorOrUnknown,
  SolverInput
} from './types';

import { CageConfigurator } from './components/CageConfigurator/CageConfigurator';
import { DigitFilter } from './components/DigitFilter/DigitFilter';
import { GridSizeSelector } from './components/GridSizeSelector/GridSizeSelector';
import { ResultsPanel } from './components/ResultsPanel/ResultsPanel';
import { ShapeDrawer } from './components/ShapeDrawer/ShapeDrawer';
import { useCrossedOut } from './hooks/useCrossedOut';
import { useDigitFilters } from './hooks/useDigitFilters';
import { useShapeDrawer } from './hooks/useShapeDrawer';
import { useSolver } from './hooks/useSolver';
import { cellKey } from './utils/adjacency';
import {
  getCanvasSize,
  isWithin
} from './utils/canvas';
import './App.css';

const DEFAULT_GRID_SIZE: GridSize = 6;
const DEFAULT_TARGET = 10;

function App(): ReactElement {
  const [gridSize, setGridSize] = useState<GridSize>(DEFAULT_GRID_SIZE);
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [operator, setOperator] = useState<OperatorOrUnknown>('+');

  const { clearAll, isShapeConnected, keepWithin, selectedCells, shape, toggleCell } = useShapeDrawer();
  const {
    clearFilters,
    excludedPerCell,
    forgetCell,
    hasFilters,
    requiredDigits,
    toggleExcluded,
    toggleRequired
  } = useDigitFilters(shape, gridSize);

  const cageKey = [gridSize, target, operator, ...shape.map(cellKey)].join('|');
  const { crossedOut, setCrossedOut } = useCrossedOut(cageKey);

  const { compute, isComputing, result } = useSolver();

  // Auto-compute when inputs change
  useEffect(() => {
    if (shape.length === 0 || !isShapeConnected) {
      return;
    }

    const input: SolverInput = {
      excludedPerCell,
      gridSize,
      operator,
      requiredDigits,
      shape,
      target
    };

    compute(input);
  }, [excludedPerCell, gridSize, shape, target, operator, isShapeConnected, requiredDigits, compute]);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Mathdoku Calculator</h1>
        <p className="app__subtitle">
          Find all valid combinations for a KenKen cage
        </p>
      </header>

      <main className="app__main">
        <section className="app__config">
          <GridSizeSelector
            onChange={(size) => {
              const canvasSize = getCanvasSize(size);
              for (const key of selectedCells.keys()) {
                if (!isWithin(key, canvasSize)) {
                  forgetCell(key);
                }
              }
              keepWithin(canvasSize);
              setGridSize(size);
            }}
            value={gridSize}
          />
          <CageConfigurator
            onOperatorChange={setOperator}
            onTargetChange={setTarget}
            operator={operator}
            target={target}
          />
        </section>

        <section className="app__shape">
          <ShapeDrawer
            gridSize={gridSize}
            isConnected={isShapeConnected}
            onClear={() => {
              clearAll();
              clearFilters();
            }}
            onToggleCell={(row, col) => {
              toggleCell(row, col);
              forgetCell(cellKey({ col, row }));
            }}
            selectedCells={selectedCells}
            shape={shape}
          />
        </section>

        {shape.length > 0 && isShapeConnected && (
          <section className="app__filters">
            <DigitFilter
              excludedPerCell={excludedPerCell}
              gridSize={gridSize}
              hasFilters={hasFilters}
              onClear={clearFilters}
              onToggleExcluded={toggleExcluded}
              onToggleRequired={toggleRequired}
              requiredDigits={requiredDigits}
              shape={shape}
            />
          </section>
        )}

        <section className="app__results">
          <ResultsPanel
            cageSize={shape.length}
            crossedOut={crossedOut}
            isComputing={isComputing}
            onCrossOut={setCrossedOut}
            result={isShapeConnected ? result : null}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
