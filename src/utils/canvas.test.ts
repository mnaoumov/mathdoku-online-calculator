import {
  describe,
  expect,
  it
} from 'vitest';

import {
  getCanvasSize,
  isWithin
} from './canvas';

describe('getCanvasSize', () => {
  it('shows the whole grid up to 6, and 6 above it', () => {
    expect(getCanvasSize(4)).toBe(4);
    expect(getCanvasSize(6)).toBe(6);
    expect(getCanvasSize(9)).toBe(6);
  });
});

describe('isWithin', () => {
  it('keeps cells inside the square and drops cells past its last row or column', () => {
    expect(isWithin('0,0', 4)).toBe(true);
    expect(isWithin('3,3', 4)).toBe(true);
    expect(isWithin('4,0', 4)).toBe(false);
    expect(isWithin('0,4', 4)).toBe(false);
  });
});
