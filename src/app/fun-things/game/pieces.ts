export type PieceType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export const PIECE_TYPES: PieceType[] = ["I", "O", "T", "S", "Z", "J", "L"];

// Spawn orientation of each shape inside its square bounding box (1 = filled).
const SHAPES: Record<PieceType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

// Frame color for each shape, from the HSC palettes (docs/layout.md + past years).
// Every shape has its own clearly different hue, including the mirror pairs
// (J/L and S/Z), so shapes stay recognizable even with photos inside.
export const PIECE_COLORS: Record<PieceType, string> = {
  I: "#89fff9", // cyan blue (long bar)
  O: "#fcd645", // yellow (square)
  T: "#ff307c", // HSC pink
  S: "#2fb36d", // green
  Z: "#a463f2", // purple
  J: "#2d47fd", // royal blue
  L: "#ff8a1f", // orange
};

export type Point = readonly [x: number, y: number];

function rotateClockwise(matrix: number[][]): number[][] {
  const n = matrix.length;
  return matrix.map((row, y) => row.map((_, x) => matrix[n - 1 - x][y]));
}

function toCells(matrix: number[][]): Point[] {
  const cells: Point[] = [];
  matrix.forEach((row, y) => row.forEach((filled, x) => filled && cells.push([x, y])));
  return cells;
}

/** ROTATIONS[type][rotation] = filled cells relative to the bounding box's top-left. */
export const ROTATIONS: Record<PieceType, Point[][]> = Object.fromEntries(
  PIECE_TYPES.map((type) => {
    const states: Point[][] = [];
    let matrix = SHAPES[type];
    for (let r = 0; r < 4; r++) {
      states.push(toCells(matrix));
      matrix = rotateClockwise(matrix);
    }
    return [type, states];
  }),
) as Record<PieceType, Point[][]>;

export const BOX_SIZE: Record<PieceType, number> = Object.fromEntries(
  PIECE_TYPES.map((type) => [type, SHAPES[type].length]),
) as Record<PieceType, number>;

// Offsets tried in order when a rotation collides (negative y = up).
export const KICKS: Point[] = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [-1, -1],
  [1, -1],
  [-2, 0],
  [2, 0],
];
