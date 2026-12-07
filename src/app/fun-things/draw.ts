import { CLEAR_ANIMATION_MS, COLS, HIDDEN_ROWS, ROWS, VISIBLE_ROWS, type Game } from "./game/engine";
import { PIECE_COLORS, ROTATIONS, type PieceType } from "./game/pieces";

const BOARD_BG = "#000a66";
const GRID = "rgba(255, 255, 255, 0.06)";

/** Sizes a canvas for its CSS box and the screen's pixel density. Returns the drawing context. */
export function prepareCanvas(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = Math.round(cssWidth * dpr);
  const h = Math.round(cssHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function sparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

/**
 * One square. With a photo: the photo inside a frame in the shape's color.
 * Without: an HSC tile (shape color with a sparkle).
 */
export function drawTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  size: number,
  type: PieceType,
  photo: HTMLImageElement | null,
) {
  const gap = Math.max(1, size * 0.04);
  const outer = size - gap * 2;
  const radius = size * 0.16;
  ctx.fillStyle = PIECE_COLORS[type];
  ctx.beginPath();
  ctx.roundRect(px + gap, py + gap, outer, outer, radius);
  ctx.fill();

  const inset = Math.max(2, size * 0.11);
  const inner = size - inset * 2;
  const innerRadius = radius * 0.6;

  if (photo && photo.complete && photo.naturalWidth > 0) {
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    const sx = (photo.naturalWidth - side) / 2;
    const sy = (photo.naturalHeight - side) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px + inset, py + inset, inner, inner, innerRadius);
    ctx.clip();
    ctx.drawImage(photo, sx, sy, side, side, px + inset, py + inset, inner, inner);
    ctx.restore();
    ctx.strokeStyle = "rgba(15, 22, 27, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px + inset, py + inset, inner, inner, innerRadius);
    ctx.stroke();
    return;
  }

  // HSC tile: soft inner panel plus a sparkle (like the footer strip glyphs)
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.beginPath();
  ctx.roundRect(px + inset, py + inset, inner, inner, innerRadius);
  ctx.fill();
  ctx.fillStyle = "rgba(0, 13, 131, 0.55)";
  sparkle(ctx, px + size / 2, py + size / 2, size * 0.2);
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  game: Game,
  cell: number,
  photos: HTMLImageElement[],
) {
  const width = COLS * cell;
  const height = VISIBLE_ROWS * cell;
  const photo = (face: number) => (face >= 0 ? (photos[face] ?? null) : null);

  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < COLS; x++) {
    ctx.moveTo(x * cell + 0.5, 0);
    ctx.lineTo(x * cell + 0.5, height);
  }
  for (let y = 1; y < VISIBLE_ROWS; y++) {
    ctx.moveTo(0, y * cell + 0.5);
    ctx.lineTo(width, y * cell + 0.5);
  }
  ctx.stroke();

  for (let y = HIDDEN_ROWS; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const square = game.board[y][x];
      if (square) drawTile(ctx, x * cell, (y - HIDDEN_ROWS) * cell, cell, square.type, photo(square.face));
    }
  }

  // Flash rows that are being cleared
  if (game.clearingRows.length > 0) {
    const t = Math.max(0, game.clearTimer) / CLEAR_ANIMATION_MS;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + 0.6 * Math.abs(Math.sin(t * Math.PI * 3))})`;
    for (const y of game.clearingRows) {
      if (y >= HIDDEN_ROWS) ctx.fillRect(0, (y - HIDDEN_ROWS) * cell, width, cell);
    }
  }

  const piece = game.active;
  if (!piece) return;

  // Ghost: where the piece will land
  if (game.status === "playing") {
    const ghost = game.cellsOf({ ...piece, y: game.ghostY() });
    ctx.strokeStyle = PIECE_COLORS[piece.type];
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    for (const [x, y] of ghost) {
      if (y < HIDDEN_ROWS) continue;
      ctx.beginPath();
      ctx.roundRect(x * cell + 3, (y - HIDDEN_ROWS) * cell + 3, cell - 6, cell - 6, cell * 0.14);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  for (const [x, y] of game.cellsOf(piece)) {
    if (y >= HIDDEN_ROWS) drawTile(ctx, x * cell, (y - HIDDEN_ROWS) * cell, cell, piece.type, photo(piece.face));
  }
}

/** Draws a small piece centered in a slot (for Hold and Next). */
export function drawPreviewPiece(
  ctx: CanvasRenderingContext2D,
  type: PieceType,
  photo: HTMLImageElement | null,
  slotX: number,
  slotY: number,
  slotW: number,
  slotH: number,
  cell: number,
) {
  const cells = ROTATIONS[type][0];
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const w = (Math.max(...xs) - minX + 1) * cell;
  const h = (Math.max(...ys) - minY + 1) * cell;
  const ox = slotX + (slotW - w) / 2;
  const oy = slotY + (slotH - h) / 2;
  for (const [x, y] of cells) drawTile(ctx, ox + (x - minX) * cell, oy + (y - minY) * cell, cell, type, photo);
}
