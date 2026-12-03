import {
  cleanup,
  fireEvent,
  render,
  screen
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import App from './App';

function click(name: RegExp | string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function isPressed(name: string): boolean {
  return screen.getByRole('button', { name }).getAttribute('aria-pressed') === 'true';
}

describe('App digit filters', () => {
  beforeEach(() => {
    render(<App />);
    // Horizontal pair with target 10 on a 6 x 6 grid: only 4 and 6, in either order
    click('Cell row 1, column 1');
    click('Cell row 1, column 2');
  });

  afterEach(cleanup);

  it('lists every combination without filters', async () => {
    await screen.findByText('2 combinations found');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });

  it('follows an exclusion in the count and the values per cell', async () => {
    click('Exclude 6 from cell 1');
    await screen.findByText('1 combination found');
    expect([...document.querySelectorAll('.cell-summary__cell-values')].map((el) => el.textContent)).toEqual(['4', '6']);

    click('Exclude 6 from cell 1');
    await screen.findByText('2 combinations found');
  });

  it('follows a required digit and clears the filters', async () => {
    click('Require 5 in the cage');
    await screen.findByText('0 combinations found');

    click('Clear filters');
    await screen.findByText('2 combinations found');
  });

  it('keeps an exclusion with its cell when the positions shift, and drops it with the cell', () => {
    click('Exclude 4 from cell 2');
    click(/^Cell row 1, column 1,/);
    expect(isPressed('Exclude 4 from cell 1')).toBe(true);

    click(/^Cell row 1, column 2,/);
    click('Cell row 1, column 2');
    expect(isPressed('Exclude 4 from cell 1')).toBe(false);
  });

  it('clears the filters with the shape', () => {
    click('Require 6 in the cage');
    click('Clear');
    click('Cell row 1, column 1');
    expect(isPressed('Require 6 in the cage')).toBe(false);
  });

  it('does not apply a required digit above the grid size', async () => {
    click('Require 6 in the cage');
    fireEvent.change(screen.getByLabelText('Target Value'), { target: { value: '7' } });
    click(/^4\s*[x×]\s*4$/);
    await screen.findByText('2 combinations found');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });
});
