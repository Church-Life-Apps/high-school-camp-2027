import { BOX_SIZE, KICKS, PIECE_TYPES, ROTATIONS, type PieceType, type Point } from "./pieces";

export const COLS = 10;
export const VISIBLE_ROWS = 20;
export const HIDDEN_ROWS = 2;
export const ROWS = VISIBLE_ROWS + HIDDEN_ROWS;

export const LOCK_DELAY_MS = 500;
export const MAX_LOCK_RESETS = 15;
export const CLEAR_ANIMATION_MS = 300;
export const LINES_PER_LEVEL = 10;
export const LINE_POINTS = [0, 100, 300, 500, 800];
/** Bonus × (streak − 1) × level for each piece in a row that clears lines. */
export const STREAK_POINTS = 50;

/** A settled square on the board. `face` is an index into the photo list, or -1 for none. */
export type Cell = { type: PieceType; face: number } | null;

export type ActivePiece = {
  type: PieceType;
  rotation: number;
  x: number;
  y: number;
  face: number;
};

export type Status = "ready" | "playing" | "paused" | "clearing" | "over";

export function fallInterval(level: number) {
  return Math.max(50, Math.round(1000 * Math.pow(0.83, level - 1)));
}

export function emptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(null));
}

type Options = {
  /** Returns a number in [0, 1). Injected so tests are repeatable. */
  random?: () => number;
  /** How many photos exist. Each new piece gets a random one. */
  faceCount?: number;
};

export class Game {
  board: Cell[][] = emptyBoard();
  active: ActivePiece | null = null;
  hold: { type: PieceType; face: number } | null = null;
  holdUsed = false;
  queue: PieceType[] = [];
  score = 0;
  lines = 0;
  level = 1;
  status: Status = "ready";
  /** Full rows waiting to be removed (for the flash animation). */
  clearingRows: number[] = [];
  clearTimer = 0;
  /** Number of lines in the most recent clear, for UI feedback. */
  lastClear = 0;
  /** Pieces in a row that each cleared at least one line. */
  streak = 0;
  /** Streak points added by the most recent clear (0 when none). */
  lastStreakBonus = 0;
  /** Goes up on every finished clear, so the UI can tell clears apart. */
  clearId = 0;

  private fallTimer = 0;
  private lockTimer = 0;
  private lockResets = 0;
  private lowestY = 0;
  private random: () => number;
  private faceCount: number;

  constructor({ random = Math.random, faceCount = 0 }: Options = {}) {
    this.random = random;
    this.faceCount = faceCount;
  }

  setFaceCount(count: number) {
    this.faceCount = count;
  }

  start() {
    this.board = emptyBoard();
    this.hold = null;
    this.holdUsed = false;
    this.queue = [];
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.clearingRows = [];
    this.lastClear = 0;
    this.streak = 0;
    this.lastStreakBonus = 0;
    this.clearId = 0;
    this.status = "playing";
    this.fillQueue();
    this.spawn(this.takeNext(), this.randomFace());
  }

  togglePause() {
    if (this.status === "playing" || this.status === "clearing") this.status = "paused";
    else if (this.status === "paused") this.status = this.clearingRows.length ? "clearing" : "playing";
  }

  pause() {
    if (this.status === "playing" || this.status === "clearing") this.status = "paused";
  }

  /** Advances time. Call once per animation frame with the elapsed milliseconds. */
  tick(dt: number) {
    if (this.status === "clearing") {
      this.clearTimer -= dt;
      if (this.clearTimer <= 0) this.finishClear();
      return;
    }
    if (this.status !== "playing" || !this.active) return;

    const interval = fallInterval(this.level);
    this.fallTimer += dt;
    while (this.fallTimer >= interval) {
      this.fallTimer -= interval;
      if (!this.tryMove(0, 1)) {
        this.fallTimer = 0;
        break;
      }
    }

    if (this.isGrounded()) {
      this.lockTimer += dt;
      if (this.lockTimer >= LOCK_DELAY_MS) this.lock();
    } else {
      this.lockTimer = 0;
    }
  }

  moveLeft() {
    return this.playerMove(-1, 0);
  }

  moveRight() {
    return this.playerMove(1, 0);
  }

  /** Moves down one row for +1 point. Returns false when the piece is resting. */
  softDrop() {
    if (this.status !== "playing" || !this.active) return false;
    if (!this.tryMove(0, 1)) return false;
    this.score += 1;
    this.fallTimer = 0;
    return true;
  }

  hardDrop() {
    if (this.status !== "playing" || !this.active) return;
    const distance = this.ghostY() - this.active.y;
    this.active.y += distance;
    this.score += distance * 2;
    this.lock();
  }

  rotate(direction: 1 | -1) {
    if (this.status !== "playing" || !this.active) return false;
    const piece = this.active;
    if (piece.type === "O") return true;

    const rotation = (piece.rotation + direction + 4) % 4;
    for (const [dx, dy] of KICKS) {
      if (this.fits(piece.type, rotation, piece.x + dx, piece.y + dy)) {
        piece.rotation = rotation;
        piece.x += dx;
        piece.y += dy;
        this.afterPlayerMove();
        return true;
      }
    }
    return false;
  }

  holdPiece() {
    if (this.status !== "playing" || !this.active || this.holdUsed) return false;
    const current = { type: this.active.type, face: this.active.face };
    if (this.hold) {
      const held = this.hold;
      this.hold = current;
      this.spawn(held.type, held.face);
    } else {
      this.hold = current;
      this.spawn(this.takeNext(), this.randomFace());
    }
    this.holdUsed = true;
    return true;
  }

  /** Row the active piece would land on. */
  ghostY() {
    const piece = this.active;
    if (!piece) return 0;
    let y = piece.y;
    while (this.fits(piece.type, piece.rotation, piece.x, y + 1)) y++;
    return y;
  }

  /** Board coordinates covered by a piece. */
  cellsOf(piece: Pick<ActivePiece, "type" | "rotation" | "x" | "y">): Point[] {
    return ROTATIONS[piece.type][piece.rotation].map(([cx, cy]) => [piece.x + cx, piece.y + cy] as const);
  }

  /** The next pieces, for the preview. */
  upcoming(count: number) {
    return this.queue.slice(0, count);
  }

  // ---------------------------------------------------------------------------

  private randomFace() {
    return this.faceCount > 0 ? Math.floor(this.random() * this.faceCount) : -1;
  }

  /** Adds shuffled sets of all 7 shapes, so each shape appears once per 7 pieces. */
  private fillQueue() {
    while (this.queue.length < 7) {
      const bag = [...PIECE_TYPES];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      this.queue.push(...bag);
    }
  }

  private takeNext() {
    const next = this.queue.shift()!;
    this.fillQueue();
    return next;
  }

  private spawn(type: PieceType, face: number) {
    const x = Math.floor((COLS - BOX_SIZE[type]) / 2);
    const y = HIDDEN_ROWS - 1;
    this.active = { type, rotation: 0, x, y, face };
    this.fallTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.lowestY = y;
    if (!this.fits(type, 0, x, y)) this.gameOver();
  }

  fits(type: PieceType, rotation: number, x: number, y: number) {
    return ROTATIONS[type][rotation].every(([cx, cy]) => {
      const bx = x + cx;
      const by = y + cy;
      return bx >= 0 && bx < COLS && by >= 0 && by < ROWS && this.board[by][bx] === null;
    });
  }

  private tryMove(dx: number, dy: number) {
    const piece = this.active;
    if (!piece || !this.fits(piece.type, piece.rotation, piece.x + dx, piece.y + dy)) return false;
    piece.x += dx;
    piece.y += dy;
    if (piece.y > this.lowestY) {
      this.lowestY = piece.y;
      this.lockResets = 0;
    }
    return true;
  }

  private playerMove(dx: number, dy: number) {
    if (this.status !== "playing") return false;
    const moved = this.tryMove(dx, dy);
    if (moved) this.afterPlayerMove();
    return moved;
  }

  /** Moving or rotating a resting piece restarts its lock timer, a limited number of times. */
  private afterPlayerMove() {
    if (this.lockResets < MAX_LOCK_RESETS) {
      this.lockTimer = 0;
      this.lockResets++;
    }
  }

  private isGrounded() {
    const piece = this.active;
    return !!piece && !this.fits(piece.type, piece.rotation, piece.x, piece.y + 1);
  }

  private lock() {
    const piece = this.active;
    if (!piece) return;
    const cells = this.cellsOf(piece);
    for (const [x, y] of cells) this.board[y][x] = { type: piece.type, face: piece.face };
    this.active = null;
    this.holdUsed = false;

    // Locking entirely above the visible board ends the game.
    if (cells.every(([, y]) => y < HIDDEN_ROWS)) {
      this.gameOver();
      return;
    }

    const full = this.board.flatMap((row, y) => (row.every(Boolean) ? [y] : []));
    if (full.length > 0) {
      this.clearingRows = full;
      this.clearTimer = CLEAR_ANIMATION_MS;
      this.status = "clearing";
    } else {
      this.lastClear = 0;
      this.streak = 0;
      this.lastStreakBonus = 0;
      this.spawn(this.takeNext(), this.randomFace());
    }
  }

  private finishClear() {
    const count = this.clearingRows.length;
    const remaining = this.board.filter((_, y) => !this.clearingRows.includes(y));
    const fresh = Array.from({ length: count }, () => Array<Cell>(COLS).fill(null));
    this.board = [...fresh, ...remaining];

    this.streak += 1;
    this.lastStreakBonus = this.streak > 1 ? STREAK_POINTS * (this.streak - 1) * this.level : 0;
    this.score += LINE_POINTS[count] * this.level + this.lastStreakBonus;
    this.clearId += 1;
    this.lines += count;
    this.level = Math.floor(this.lines / LINES_PER_LEVEL) + 1;
    this.lastClear = count;
    this.clearingRows = [];
    this.status = "playing";
    this.spawn(this.takeNext(), this.randomFace());
  }

  private gameOver() {
    this.status = "over";
    this.active = null;
  }
}
