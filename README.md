# Mathdoku Online Calculator

A web-based calculator that finds every valid number combination for a single cage in a [Mathdoku / KenKen](https://en.wikipedia.org/wiki/KenKen) puzzle.

Draw the cage shape, pick the target value and operator, and the solver lists every combination that satisfies the puzzle's row/column uniqueness rules — together with the set of possible values for each individual cell.

## Features

- **Configurable grid size** — 4 x 4 through 9 x 9.
- **Visual shape drawer** — click cells to build a connected cage of any orthogonally connected shape.
- **Cage configuration** — set the target value and pick an operator: `+`, `-`, `×`, `÷`, or `?` (unknown — tries them all).
- **Live solving** — results recompute automatically whenever the inputs change.
- **Per-cell candidate sets** — for each cell in the cage, see exactly which digits can still appear across all valid combinations.
- **Digit sets** — switch the list from every placement to each digit set once, with its number of placements, and see the digits every combination needs.
- **Digit filters** — exclude a value from one cell when its row or column already holds it, or require a digit somewhere in the cage.
- **Crossing out** — click a combination to cross it out; the total and the values per cell then use only the rest. Click it again to restore it.
- **Mathdoku-correct constraints** — values inside a single row or column of the cage must be distinct, matching real puzzle rules.
- **Subtract / divide handling** — these operators are only enumerated for 2-cell cages, as in standard Mathdoku.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/) for dev server and bundling
- [Vitest](https://vitest.dev/) for unit tests
- [ESLint](https://eslint.org/) (typescript-eslint, perfectionist, react-hooks, react-refresh, stylistic, eslint-comments)
- [dprint](https://dprint.dev/) for formatting
- [cspell](https://cspell.org/) for spellcheck

## Getting started

```sh
npm install
npm run dev
```

Then open the URL printed by Vite (typically `http://localhost:5173`).

## Scripts

| Script         | What it does                                                |
|----------------|-------------------------------------------------------------|
| `dev`          | Start the Vite dev server with HMR.                         |
| `build`        | Type-check the project and produce a production bundle.     |
| `preview`      | Serve the production bundle locally.                        |
| `test`         | Run the Vitest unit-test suite.                             |
| `lint`         | Run ESLint over the repo.                                   |
| `lint:fix`     | Run ESLint with autofix.                                    |
| `format`       | Format the codebase with dprint.                            |
| `format:check` | Check formatting without writing changes.                   |
| `spellcheck`   | Run cspell across the repo.                                 |
| `check`        | Run spellcheck + lint + format check + build (CI gate).     |

## Project layout

```
src/
  App.tsx          Top-level layout and state wiring.
  components/      UI: GridSizeSelector, CageConfigurator, ShapeDrawer, DigitFilter, ResultsPanel.
  hooks/           useShapeDrawer (cage drawing), useDigitFilters (digit filters), useCrossedOut (crossed-out combinations), useSolver (solver integration).
  solver/          Pure solver: candidate generation, operator handling, constraints, digit filters, digit sets, combination grouping.
  types/           Shared domain types (grid, operator, solver I/O, constraints).
  utils/           Adjacency check, formatting helpers.
```

Unit tests live next to the source file they cover (e.g., `solver/solve.ts` is tested by `solver/solve.test.ts`).

The solver lives in `src/solver/` and is independent of React — it takes a `SolverInput` (`gridSize`, `shape`, `target`, `operator`, and the optional `excludedPerCell` and `requiredDigits`) and returns a `SolverResult` with all valid combinations, per-cell candidate sets, and timing.

## See also

| Tool | Features | How Mathdoku Online Calculator differs |
| --- | --- | --- |
| [`Interactive Killer Sudoku Cage Combination Calculator`](https://quietdoku.com/killer/how-to-play#combinations) | Killer Sudoku cage sums; unordered digit sets; excluded and required digits; printable chart | Same goal, for Mathdoku instead of Killer Sudoku; adds: all four operators, cage shapes, grids from 4 x 4, repeated digits across rows and columns, values per cell, digits excluded per cell; omits: printable chart |
| [`KenKen Combinations`](https://www.sudokuwiki.org/KenKen_Combinations) | Reference tables for 6 x 6 cages, grouped by how many bends the cage has | Covers the same question by calculation; adds: grids up to 9 x 9, the drawn cage shape, values per cell; omits: printed tables |
| [`KenKen Helper`](https://homepages.bluffton.edu/~nesterd/apps/kenkenhelp.html) | Possible contents of one cage, 4 x 4 to 9 x 9; cage height or width limit; crossing out; saved history | Same goal; adds: the exact cage shape, values per cell, unknown operator; omits: history |
| [`KenKen Solver`](https://billabob.github.io/kenkensolver/kenkensolver.html) | Solves and rates whole puzzles step by step; hints; batch mode; puzzle import and links | Narrower than a puzzle solver: one cage, no full puzzle to enter; omits: hints, solving, rating |
| [`kenken.gg`](https://kenken.gg/) | Solves whole puzzles in the browser; reads a puzzle from a photo | Narrower than a puzzle solver: one cage, listing every combination; omits: solving, photo input |

Last searched for similar tools on 2026-12-03.

## Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/mathdoku-online-calculator/issues/new/choose), not as blank issues.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/mathdoku-online-calculator/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the version you used and your operating system.

## License

[MIT](https://github.com/mnaoumov/mathdoku-online-calculator/blob/main/LICENSE)
