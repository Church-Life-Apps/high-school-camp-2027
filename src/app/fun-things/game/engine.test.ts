import { describe, expect, it } from "vitest";
import {
  CLEAR_ANIMATION_MS,
  COLS,
  Game,
  HIDDEN_ROWS,
  LOCK_DELAY_MS,
  ROWS,
  fallInterval,
  type Cell,
} from "./engine";
import { PIECE_TYPES, ROTATIONS, type PieceType } from "./pieces";
import { scoreIsPlausible } from "./validate";
import { checkName } from "./names";

/** Small repeatable random number generator. */
function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function newGame(seed = 1) {
  const game = new Game({ random: seeded(seed) });
  game.start();
  return game;
}

/** Replaces the active piece with a specific shape at the spawn position. */
function force(game: Game, type: PieceType, x?: number, y = HIDDEN_ROWS - 1) {
  game.active = { type, rotation: 0, x: x ?? (type === "O" ? 4 : 3), y, face: -1 };
}

const filled = (type: PieceType = "O"): Cell => ({ type, face: -1 });

/** Fills a row except the given columns. */
function fillRow(game: Game, y: number, gaps: number[] = []) {
  for (let x = 0; x < COLS; x++) game.board[y][x] = gaps.includes(x) ? null : filled();
}

describe("pieces", () => {
  it("every rotation of every shape has 4 cells", () => {
    for (const type of PIECE_TYPES) {
      for (const cells of ROTATIONS[type]) expect(cells).toHaveLength(4);
    }
  });

  it("four clockwise turns return to the start", () => {
    const game = newGame();
    force(game, "T", 3, 8);
    const before = game.cellsOf(game.active!);
    for (let i = 0; i < 4; i++) game.rotate(1);
    expect(game.cellsOf(game.active!)).toEqual(before);
  });
});

describe("random bag", () => {
  it("deals each of the 7 shapes once per group of 7", () => {
    const game = new Game({ random: seeded(42) });
    game.start();
    const seen: PieceType[] = [game.active!.type, ...game.upcoming(6)];
    expect(new Set(seen).size).toBe(7);
  });

  it("gives a random face index when photos exist, and -1 when not", () => {
    const withFaces = new Game({ random: seeded(3), faceCount: 5 });
    withFaces.start();
    expect(withFaces.active!.face).toBeGreaterThanOrEqual(0);
    expect(withFaces.active!.face).toBeLessThan(5);
    expect(newGame().active!.face).toBe(-1);
  });
});

describe("movement", () => {
  it("stops at the left and right walls", () => {
    const game = newGame();
    force(game, "O");
    for (let i = 0; i < 20; i++) game.moveLeft();
    expect(Math.min(...game.cellsOf(game.active!).map(([x]) => x))).toBe(0);
    for (let i = 0; i < 20; i++) game.moveRight();
    expect(Math.max(...game.cellsOf(game.active!).map(([x]) => x))).toBe(COLS - 1);
  });

  it("does not move into settled blocks", () => {
    const game = newGame();
    force(game, "O", 4, 10);
    game.board[10][3] = filled();
    expect(game.moveLeft()).toBe(false);
  });

  it("falls one row per gravity interval", () => {
    const game = newGame();
    force(game, "O");
    const y = game.active!.y;
    game.tick(fallInterval(1));
    expect(game.active!.y).toBe(y + 1);
  });

  it("soft drop scores 1 per row and hard drop 2 per row", () => {
    const game = newGame();
    force(game, "O");
    game.softDrop();
    expect(game.score).toBe(1);
    const distance = game.ghostY() - game.active!.y;
    game.hardDrop();
    expect(game.score).toBe(1 + distance * 2);
  });
});

describe("rotation", () => {
  it("kicks away from the wall instead of failing", () => {
    const game = newGame();
    force(game, "I", 0, 10);
    game.rotate(1); // vertical
    for (let i = 0; i < 5; i++) game.moveLeft();
    expect(game.rotate(1)).toBe(true);
    for (const [x] of game.cellsOf(game.active!)) expect(x).toBeGreaterThanOrEqual(0);
  });

  it("does not rotate when no kick fits", () => {
    const game = newGame();
    force(game, "T", 4, 8);
    // Fill every square except the ones the T piece is sitting in
    const own = new Set(game.cellsOf(game.active!).map(([x, y]) => `${x},${y}`));
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) if (!own.has(`${x},${y}`)) game.board[y][x] = filled();
    }
    const before = game.cellsOf(game.active!);
    expect(game.rotate(1)).toBe(false);
    expect(game.cellsOf(game.active!)).toEqual(before);
  });
});

describe("locking", () => {
  it("locks after the lock delay once resting", () => {
    const game = newGame();
    force(game, "O");
    game.active!.y = game.ghostY();
    const first = game.active;
    game.tick(LOCK_DELAY_MS - 1);
    expect(game.active).toBe(first);
    game.tick(2);
    expect(game.active).not.toBe(first);
    expect(game.board[ROWS - 1][4]).not.toBeNull();
  });
});

describe("hold", () => {
  it("stores the piece and only works once per piece", () => {
    const game = newGame();
    const first = game.active!.type;
    const next = game.upcoming(1)[0];
    expect(game.holdPiece()).toBe(true);
    expect(game.hold?.type).toBe(first);
    expect(game.active!.type).toBe(next);
    expect(game.holdPiece()).toBe(false);
  });

  it("swaps back after the next piece locks", () => {
    const game = newGame();
    const first = game.active!.type;
    game.holdPiece();
    game.hardDrop();
    expect(game.holdPiece()).toBe(true);
    expect(game.active!.type).toBe(first);
  });
});

describe("line clears", () => {
  function clearWith(lines: number, level = 1) {
    const game = newGame();
    game.level = level;
    game.lines = (level - 1) * 10;
    for (let i = 0; i < lines; i++) fillRow(game, ROWS - 1 - i, [0]);
    force(game, "I", 0, 10);
    game.rotate(1); // vertical I, column 2 of its box
    while (game.cellsOf(game.active!)[0][0] > 0) game.moveLeft();
    const dropBonus = (game.ghostY() - game.active!.y) * 2;
    game.hardDrop();
    expect(game.status).toBe("clearing");
    game.tick(CLEAR_ANIMATION_MS);
    return { game, dropBonus };
  }

  it.each([
    [1, 100],
    [2, 300],
    [3, 500],
    [4, 800],
  ])("clearing %i line(s) scores %i at level 1", (lines, points) => {
    const { game, dropBonus } = clearWith(lines);
    expect(game.score).toBe(points + dropBonus);
    expect(game.lines).toBe(lines);
  });

  it("multiplies by level", () => {
    const { game, dropBonus } = clearWith(4, 3);
    expect(game.score).toBe(800 * 3 + dropBonus);
  });

  it("removes cleared rows and shifts rows above down", () => {
    const game = newGame();
    fillRow(game, ROWS - 1, [0]);
    game.board[ROWS - 2][5] = filled("T");
    force(game, "I", 0, 10);
    game.rotate(1);
    while (game.cellsOf(game.active!)[0][0] > 0) game.moveLeft();
    game.hardDrop();
    game.tick(CLEAR_ANIMATION_MS);
    expect(game.board[ROWS - 1][5]?.type).toBe("T");
    expect(game.board[ROWS - 1][0]?.type).toBe("I");
  });

  it("levels up every 10 lines and falls faster", () => {
    const game = newGame();
    game.lines = 9;
    fillRow(game, ROWS - 1, [0]);
    force(game, "I", 0, 10);
    game.rotate(1);
    while (game.cellsOf(game.active!)[0][0] > 0) game.moveLeft();
    game.hardDrop();
    game.tick(CLEAR_ANIMATION_MS);
    expect(game.level).toBe(2);
    expect(fallInterval(2)).toBeLessThan(fallInterval(1));
    expect(fallInterval(99)).toBe(50);
  });
});

describe("streak bonus", () => {
  function emptyBoard(game: Game) {
    for (let y = 0; y < ROWS; y++) game.board[y] = Array<Cell>(COLS).fill(null);
  }

  /** Clears one line with a vertical I and returns the points it earned (minus drop points). */
  function clearOne(game: Game) {
    emptyBoard(game);
    fillRow(game, ROWS - 1, [0]);
    force(game, "I", 0, 10);
    game.rotate(1);
    while (game.cellsOf(game.active!)[0][0] > 0) game.moveLeft();
    const before = game.score + (game.ghostY() - game.active!.y) * 2;
    game.hardDrop();
    game.tick(CLEAR_ANIMATION_MS);
    return game.score - before;
  }

  function placeWithoutClearing(game: Game) {
    emptyBoard(game);
    force(game, "O");
    game.hardDrop();
  }

  it("adds 50 × (streak − 1) × level for clears in a row", () => {
    const game = newGame();
    expect(clearOne(game)).toBe(100);
    expect(game.streak).toBe(1);
    expect(game.lastStreakBonus).toBe(0);
    expect(clearOne(game)).toBe(100 + 50);
    expect(game.streak).toBe(2);
    expect(clearOne(game)).toBe(100 + 100);
    expect(game.lastStreakBonus).toBe(100);
  });

  it("resets when a piece clears nothing", () => {
    const game = newGame();
    clearOne(game);
    clearOne(game);
    placeWithoutClearing(game);
    expect(game.streak).toBe(0);
    expect(game.lastStreakBonus).toBe(0);
    expect(clearOne(game)).toBe(100);
  });

  it("multiplies by level", () => {
    const game = newGame();
    game.level = 3;
    game.lines = 20;
    clearOne(game);
    expect(clearOne(game)).toBe(100 * 3 + 50 * 3);
  });

  it("restarts with a new game", () => {
    const game = newGame();
    clearOne(game);
    clearOne(game);
    game.start();
    expect(game.streak).toBe(0);
    expect(game.clearId).toBe(0);
  });
});

describe("game over", () => {
  it("ends when a new piece can't appear", () => {
    const game = newGame();
    for (let y = HIDDEN_ROWS; y < ROWS; y++) fillRow(game, y, [y % COLS]);
    force(game, "O", 4, 0);
    game.hardDrop();
    expect(game.status).toBe("over");
  });

  it("ignores input after game over", () => {
    const game = newGame();
    game.status = "over";
    expect(game.moveLeft()).toBe(false);
    expect(game.holdPiece()).toBe(false);
  });
});

describe("pause", () => {
  it("freezes gravity while paused", () => {
    const game = newGame();
    force(game, "O");
    const y = game.active!.y;
    game.togglePause();
    game.tick(5000);
    expect(game.active!.y).toBe(y);
    game.togglePause();
    expect(game.status).toBe("playing");
  });
});

describe("scoreIsPlausible", () => {
  it("accepts a normal game", () => {
    expect(scoreIsPlausible({ score: 4200, lines: 25, level: 3, elapsedMs: 4 * 60_000 })).toBe(true);
  });

  it("rejects a level that doesn't match the lines", () => {
    expect(scoreIsPlausible({ score: 1000, lines: 5, level: 7, elapsedMs: 60_000 })).toBe(false);
  });

  it("allows scores that include streak bonuses", () => {
    // 30 singles in streaks of 6 at level 4: 30 × 100 × 4 + 5 × (50+100+150+200+250) × 4
    expect(scoreIsPlausible({ score: 12_000 + 15_000, lines: 30, level: 4, elapsedMs: 5 * 60_000 })).toBe(true);
  });

  it("rejects too many lines for the time played", () => {
    expect(scoreIsPlausible({ score: 5000, lines: 100, level: 11, elapsedMs: 5_000 })).toBe(false);
  });

  it("rejects a score too high for the lines cleared", () => {
    expect(scoreIsPlausible({ score: 9_999_999, lines: 10, level: 2, elapsedMs: 10 * 60_000 })).toBe(false);
  });

  it("rejects zero, negative and non-integer values", () => {
    expect(scoreIsPlausible({ score: 0, lines: 0, level: 1, elapsedMs: 1000 })).toBe(false);
    expect(scoreIsPlausible({ score: -5, lines: 0, level: 1, elapsedMs: 1000 })).toBe(false);
    expect(scoreIsPlausible({ score: 10.5, lines: 0, level: 1, elapsedMs: 1000 })).toBe(false);
  });
});

describe("checkName", () => {
  it("accepts and tidies normal names", () => {
    expect(checkName("  Sam   Lee ")).toEqual({ name: "Sam Lee" });
    expect(checkName("J.R. O'Neil-2")).toEqual({ name: "J.R. O'Neil-2" });
    expect(checkName("Zoë")).toEqual({ name: "Zoë" });
  });

  it("rejects empty, too long and odd characters", () => {
    expect(checkName("   ")).toHaveProperty("error");
    expect(checkName("a".repeat(17))).toHaveProperty("error");
    expect(checkName("<script>")).toHaveProperty("error");
    expect(checkName(42)).toHaveProperty("error");
  });

  it("blocks bad words, including disguised ones", () => {
    expect(checkName("shit")).toHaveProperty("error");
    expect(checkName("Sh1t Head")).toHaveProperty("error");
    expect(checkName("s.h.i.t")).toHaveProperty("error");
  });
});

describe("music speed", () => {
  it("speeds up with the level and caps at 1.5×", async () => {
    const { rateForLevelsGained } = await import("../music");
    expect(rateForLevelsGained(0)).toBe(1);
    expect(rateForLevelsGained(9)).toBeCloseTo(1.36);
    expect(rateForLevelsGained(12)).toBeCloseTo(1.48);
    expect(rateForLevelsGained(30)).toBe(1.5);
    expect(rateForLevelsGained(-3)).toBe(1);
  });
});
