const MAX_CANVAS_SIZE = 6;

/** The number of rows and columns the shape drawer shows for a grid size. */
export function getCanvasSize(gridSize: number): number {
  return Math.min(gridSize, MAX_CANVAS_SIZE);
}

/** Whether the cell with key "row,col" lies in the top-left `size` x `size` square. */
export function isWithin(key: string, size: number): boolean {
  const [row, col] = key.split(',').map(Number);
  return row !== undefined && col !== undefined && row < size && col < size;
}
