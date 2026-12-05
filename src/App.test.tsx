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

describe('App combination views', () => {
  beforeEach(() => {
    render(<App />);
    click('Cell row 1, column 1');
    click('Cell row 1, column 2');
  });

  afterEach(cleanup);

  function getCards(): (null | string)[] {
    return [...document.querySelectorAll('.combination-card')].map((el) => el.textContent);
  }

  function setTarget(value: string): void {
    fireEvent.change(screen.getByLabelText('Target Value'), { target: { value } });
  }

  it('lists placements first, and each digit set once after the switch', async () => {
    await screen.findByText('2 combinations found');
    expect(getCards()).toEqual(['46', '64']);

    click('Digit sets');
    expect(isPressed('Digit sets')).toBe(true);
    expect(getCards()).toEqual(['462 placements']);

    click('Placements');
    expect(getCards()).toEqual(['46', '64']);
  });

  it('keeps the view when the inputs change, and follows the filters', async () => {
    await screen.findByText('2 combinations found');
    click('Digit sets');
    click('Exclude 6 from cell 1');
    await screen.findByText('1 combination found');
    expect(getCards()).toEqual(['461 placement']);
  });

  it('says when no digit is needed by every combination', async () => {
    await screen.findByText('2 combinations found');
    expect(document.querySelector('.common-digits__values')?.textContent).toBe('4, 6');

    setTarget('7');
    await screen.findByText('6 combinations found');
    expect(document.querySelector('.common-digits__values')?.textContent).toBe('None');
  });

  it('keeps the digit sets apart per operator', async () => {
    setTarget('6');
    click('?');
    // + gives 1 5 and 2 4, × gives 1 6 and 2 3, ÷ gives 1 6; - gives nothing on a 6 x 6 grid
    await screen.findByText('10 combinations found');
    click('Digit sets');
    expect(getCards()).toEqual(['152 placements', '242 placements', '162 placements', '232 placements', '162 placements']);
  });
});

describe('App grid shrink', () => {
  beforeEach(() => {
    render(<App />);
  });

  afterEach(cleanup);

  it('drops the selected cells the smaller grid no longer shows, and their exclusions', async () => {
    // Vertical pair across rows 4 and 5 with target 10 on a 6 x 6 grid: 4 and 6, in either order
    click('Cell row 4, column 1');
    click('Cell row 5, column 1');
    await screen.findByText('2 combinations found');
    click('Exclude 4 from cell 2');

    click(/^4\s*[x×]\s*4$/);
    expect(screen.queryByRole('button', { name: /^Cell row 5,/ })).toBeNull();
    screen.getByText('1 cell selected');
    expect(isPressed('Cell row 4, column 1, selected as position 1')).toBe(true);
    await screen.findByText('0 combinations found');

    click(/^6\s*[x×]\s*6$/);
    expect(isPressed('Cell row 5, column 1')).toBe(false);
    click('Cell row 5, column 1');
    expect(isPressed('Exclude 4 from cell 2')).toBe(false);
    await screen.findByText('2 combinations found');
  });

  it('drops every cell when none is left on the smaller grid', () => {
    click('Cell row 5, column 5');
    click('Cell row 5, column 6');
    click(/^4\s*[x×]\s*4$/);
    screen.getByText('Tap cells to draw the cage shape');
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });
});

describe('App crossing out', () => {
  beforeEach(async () => {
    render(<App />);
    click('Cell row 1, column 1');
    click('Cell row 1, column 2');
    await screen.findByText('2 combinations found');
  });

  afterEach(cleanup);

  function getValuesPerCell(): (null | string)[] {
    return [...document.querySelectorAll('.cell-summary__cell-values')].map((el) => el.textContent);
  }

  it('leaves a crossed-out combination out of the total and the values, and restores it', () => {
    click('Cross out 4, 6');
    expect(isPressed('Cross out 4, 6')).toBe(true);
    screen.getByText('1 combination found, 1 crossed out');
    expect(getValuesPerCell()).toEqual(['6', '4']);

    click('Cross out 4, 6');
    expect(isPressed('Cross out 4, 6')).toBe(false);
    screen.getByText('2 combinations found');
    expect(getValuesPerCell()).toEqual(['4, 6', '4, 6']);
  });

  it('keeps the list when everything is crossed out', () => {
    click('Cross out 4, 6');
    click('Cross out 6, 4');
    screen.getByText('0 combinations found, 2 crossed out');
    expect(getValuesPerCell()).toEqual(['None', 'None']);

    click('Cross out 6, 4');
    expect(getValuesPerCell()).toEqual(['6', '4']);
  });

  it('crosses out and restores every placement of a digit set', () => {
    click('Cross out 4, 6');
    click('Digit sets');
    expect(isPressed('Cross out 4, 6 (1 of 2 placements)')).toBe(false);

    click('Cross out 4, 6 (1 of 2 placements)');
    expect(isPressed('Cross out 4, 6 (2 placements)')).toBe(true);
    screen.getByText('0 combinations found, 2 crossed out');

    click('Cross out 4, 6 (2 placements)');
    screen.getByText('2 combinations found');
  });

  it('keeps the crossings apart per operator', async () => {
    fireEvent.change(screen.getByLabelText('Target Value'), { target: { value: '6' } });
    click('?');
    await screen.findByText('10 combinations found');
    const [product, quotient] = screen.getAllByRole('button', { name: 'Cross out 1, 6' });
    fireEvent.click(product!);
    screen.getByText('9 combinations found, 1 crossed out');
    expect(product?.getAttribute('aria-pressed')).toBe('true');
    expect(quotient?.getAttribute('aria-pressed')).toBe('false');
    expect([...document.querySelectorAll('.combination-list__group-title')].map((el) => el.textContent)).toContain('× (3)');
  });

  it('keeps the crossings when a filter changes', async () => {
    click('Cross out 4, 6');
    click('Require 6 in the cage');
    await screen.findByText('1 combination found, 1 crossed out');
  });

  it.each<[string, () => void, () => void]>([
    ['grid size', (): void => {
      click(/^7\s*[x×]\s*7$/);
    }, (): void => {
      click(/^6\s*[x×]\s*6$/);
    }],
    ['operator', (): void => {
      click('×');
    }, (): void => {
      click('+');
    }],
    ['shape', (): void => {
      click('Cell row 1, column 3');
    }, (): void => {
      click(/^Cell row 1, column 3,/);
    }],
    ['target', (): void => {
      fireEvent.change(screen.getByLabelText('Target Value'), { target: { value: '7' } });
    }, (): void => {
      fireEvent.change(screen.getByLabelText('Target Value'), { target: { value: '10' } });
    }]
  ])('clears the crossings when the %s changes, also after a change back', async (_name, change, changeBack) => {
    click('Cross out 4, 6');
    change();
    changeBack();
    await screen.findByText('2 combinations found');
    expect(isPressed('Cross out 4, 6')).toBe(false);
  });
});
