"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { COLS, Game, VISIBLE_ROWS, type Status } from "./game/engine";
import type { PieceType } from "./game/pieces";
import { MAX_NAME_LENGTH, checkName } from "./game/names";
import { drawBoard, drawPreviewPiece, prepareCanvas } from "./draw";
import { FACES, faceImages } from "./faces";
import { makesBoard, type LeaderboardEntry, type LeaderboardResponse } from "./leaderboard-types";
import { startRun, submitScore } from "./actions";
import { useMusicControls } from "./MusicContext";
import MusicPlayer from "./MusicPlayer";
import { playLevelUp, playStreak } from "./sfx";

const BEST_KEY = "hsc-stacker-best";
const NAME_KEY = "hsc-stacker-name";
const POLL_MS = 15_000;

// Board sizing. The fixed site nav is 71px tall (Navbar). The whole game column
// (stats bar, board, touch buttons) must fit in the visible screen below it.
const NAV_HEIGHT = 71;
const BOARD_BORDER = 4;
const FIT_MARGIN = 8;
const MIN_CELL = 12;
const MAX_CELL = 36;

// Holding a direction: first move right away, repeats start after DELAY, then every RATE ms.
const REPEAT = {
  left: { delay: 170, rate: 50 },
  right: { delay: 170, rate: 50 },
  down: { delay: 0, rate: 45 },
} as const;
type HeldKey = keyof typeof REPEAT;

type Hud = {
  status: Status;
  score: number;
  lines: number;
  level: number;
  best: number;
  hold: { type: PieceType; face: number } | null;
  holdUsed: boolean;
  next: PieceType[];
  /** The most recent streak bonus, shown as a popup on the board. */
  streak: { id: number; count: number; bonus: number } | null;
};

const INITIAL_HUD: Hud = {
  status: "ready",
  score: 0,
  lines: 0,
  level: 1,
  best: 0,
  hold: null,
  holdUsed: false,
  next: [],
  streak: null,
};

type SubmitState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "saved"; rank: number; name: string }
  | { status: "error"; message: string };

const numberFormat = new Intl.NumberFormat("en-US");

// ---------------------------------------------------------------------------
// Live leaderboard

type BoardState = { status: "loading" | "ready" | "disabled" | "error"; scores: LeaderboardEntry[] };

function useLeaderboard() {
  const [board, setBoard] = useState<BoardState>({ status: "loading", scores: [] });

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as LeaderboardResponse;
      setBoard(data.enabled ? { status: "ready", scores: data.scores } : { status: "disabled", scores: [] });
    } catch {
      setBoard((prev) => (prev.status === "ready" ? prev : { status: "error", scores: [] }));
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [load]);

  return { ...board, reload: load };
}

// ---------------------------------------------------------------------------
// Small canvases for Hold and Next

function PiecePreview({
  pieces,
  slots,
  label,
  dim = false,
  compact = false,
}: {
  pieces: { type: PieceType; face: number }[];
  slots: number;
  label: string;
  dim?: boolean;
  /** Smaller version for the phone stats bar */
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const SLOT_W = compact ? 60 : 88;
  const SLOT_H = compact ? 36 : 56;
  const CELL = compact ? 12 : 18;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const ctx = prepareCanvas(canvas, SLOT_W, SLOT_H * slots);
      if (!ctx) return;
      ctx.clearRect(0, 0, SLOT_W, SLOT_H * slots);
      const photos = faceImages();
      pieces.slice(0, slots).forEach((p, i) => {
        const photo = p.face >= 0 ? (photos[p.face] ?? null) : null;
        drawPreviewPiece(ctx, p.type, photo, 0, i * SLOT_H, SLOT_W, SLOT_H, CELL);
      });
    };
    draw();
    // Redraw once photos finish loading
    const pending = faceImages().filter((img) => !img.complete);
    pending.forEach((img) => img.addEventListener("load", draw, { once: true }));
    return () => pending.forEach((img) => img.removeEventListener("load", draw));
  }, [pieces, slots, SLOT_W, SLOT_H, CELL]);

  return (
    <div className={`flex flex-col items-center ${compact ? "gap-1" : "gap-2"}`}>
      <span className={`font-mono font-medium tracking-[0.16em] ${compact ? "text-[10px]" : "text-xs"}`}>{label}</span>
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`transition-opacity ${dim ? "opacity-35" : ""}`}
        style={{ width: SLOT_W, height: SLOT_H * slots }}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-hsc-link sm:text-xs">{label}</span>
      <span className="font-display text-lg leading-tight tabular-nums sm:text-2xl">{value}</span>
    </div>
  );
}

function TouchButton({
  label,
  children,
  onPress,
  onRelease,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  onPress: () => void;
  onRelease?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress();
      }}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onLostPointerCapture={onRelease}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex h-12 touch-none items-center justify-center rounded-xl bg-white/10 font-mono text-lg font-semibold text-white select-none active:bg-white/25 ${className}`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------

export default function Stacker() {
  const boardWrapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  // Invisible element that is 100svh tall: the visible height with the browser's toolbars showing
  const screenProbeRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const heldRef = useRef<Partial<Record<HeldKey, { elapsed: number; repeats: number }>>>({});
  const runRef = useRef<{ token: string | null }>({ token: null });
  const swipeRef = useRef<{ x: number; y: number; t: number; moved: number; dropped: boolean } | null>(null);
  /** A rotate or hold pressed during the line-clear flash, applied to the next piece. */
  const bufferedRef = useRef<"rotateCW" | "rotateCCW" | "hold" | null>(null);

  const [hud, setHud] = useState<Hud>(INITIAL_HUD);
  const [hasToken, setHasToken] = useState(false);
  const [name, setName] = useState("");
  const [submit, setSubmit] = useState<SubmitState>({ status: "idle" });
  const leaderboard = useLeaderboard();
  const music = useMusicControls();
  const prevStatusRef = useRef<Status>("ready");
  const prevLevelRef = useRef(1);

  // --- Actions --------------------------------------------------------------

  const act = useCallback((key: HeldKey | "rotateCW" | "rotateCCW" | "drop" | "hold") => {
    const game = gameRef.current;
    if (!game) return;
    if (game.status === "clearing") {
      // No piece during the line-clear flash. Remember a rotate or hold and apply it
      // to the next piece (not hard drop, so a double-tap can't slam the next one down).
      if (key === "rotateCW" || key === "rotateCCW" || key === "hold") bufferedRef.current = key;
      return;
    }
    if (key === "left") game.moveLeft();
    else if (key === "right") game.moveRight();
    else if (key === "down") game.softDrop();
    else if (key === "rotateCW") game.rotate(1);
    else if (key === "rotateCCW") game.rotate(-1);
    else if (key === "drop") game.hardDrop();
    else if (key === "hold") game.holdPiece();
  }, []);

  const press = useCallback(
    (key: HeldKey) => {
      if (heldRef.current[key]) return;
      act(key);
      heldRef.current[key] = { elapsed: 0, repeats: 0 };
    },
    [act],
  );

  const release = useCallback((key: HeldKey) => {
    delete heldRef.current[key];
  }, []);

  const startGame = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    heldRef.current = {};
    bufferedRef.current = null;
    runRef.current.token = null;
    setHasToken(false);
    setSubmit({ status: "idle" });
    game.setFaceCount(FACES.length);
    game.start();
    // Start the music here, inside the click or key press, because browsers only allow audio after a user action
    music.autoStart();

    // Signed start time, so the leaderboard can sanity-check the score later
    startRun()
      .then((token) => {
        runRef.current.token = token;
        setHasToken(Boolean(token));
      })
      .catch(() => {});

    // Bring the whole game column into view just below the fixed nav
    const column = columnRef.current;
    if (column) {
      const rect = column.getBoundingClientRect();
      const screenH = screenProbeRef.current?.offsetHeight || window.innerHeight;
      if (rect.top < NAV_HEIGHT || rect.bottom > screenH) {
        window.scrollTo({ top: window.scrollY + rect.top - NAV_HEIGHT - FIT_MARGIN, behavior: "smooth" });
      }
    }
  }, [music]);

  const togglePause = useCallback(() => {
    heldRef.current = {};
    gameRef.current?.togglePause();
  }, []);

  // --- Music follows the game ---------------------------------------------------

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = hud.status;
    if (hud.status === "paused") music.pauseForGame();
    else if (prev === "paused") music.resumeForGame();
    if (hud.status === "over") music.setLevel(1);
  }, [hud.status, music]);

  // A hidden tab pauses the game (see the game loop), but the status above only
  // updates on the next animation frame, and those don't run in a hidden tab. So
  // pause the music right away here. Resume brings it back as usual.
  useEffect(() => {
    const onVisibility = () => {
      const status = gameRef.current?.status;
      if (
        document.visibilityState === "hidden" &&
        (status === "playing" || status === "clearing" || status === "paused")
      ) {
        music.pauseForGame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [music]);

  // Faster pieces, faster music, and a chime on each level-up
  useEffect(() => {
    const prevLevel = prevLevelRef.current;
    prevLevelRef.current = hud.level;
    if (hud.status === "playing" || hud.status === "clearing") {
      music.setLevel(hud.level);
      if (hud.level > prevLevel) playLevelUp();
    }
  }, [hud.level, hud.status, music]);

  // --- Board size ---------------------------------------------------------------
  // Pick a whole-pixel square size so the entire game column (stats bar, board and
  // touch buttons) fits on screen below the nav. Uses 100svh, the height with the
  // browser's toolbars showing, so nothing ends up behind Safari's bottom bar.

  useLayoutEffect(() => {
    const root = rootRef.current;
    const column = columnRef.current;
    const wrap = boardWrapRef.current;
    const canvas = canvasRef.current;
    const probe = screenProbeRef.current;
    if (!root || !column || !wrap || !canvas || !probe) return;

    let current = 0;
    const fit = () => {
      const screenH = probe.offsetHeight || window.innerHeight;
      // Everything in the column except the board (stats bar, buttons, gaps)
      const others = column.offsetHeight - wrap.offsetHeight;
      // Desktop: three columns, the middle one sized by the board itself, so use the max.
      // Phones and tablets: one column, so the board can use the full width.
      const threeColumns = getComputedStyle(root).gridTemplateColumns.trim().split(/\s+/).length > 1;
      const availW = (threeColumns ? MAX_CELL * COLS + BOARD_BORDER * 2 : root.clientWidth) - BOARD_BORDER * 2;
      const availH = screenH - NAV_HEIGHT - FIT_MARGIN * 2 - others - BOARD_BORDER * 2;
      const cell = Math.max(
        MIN_CELL,
        Math.floor(Math.min(availW / COLS, availH / VISIBLE_ROWS, MAX_CELL)),
      );
      if (cell === current) return;
      current = cell;
      const w = `${cell * COLS}px`;
      const h = `${cell * VISIBLE_ROWS}px`;
      wrap.style.width = w;
      wrap.style.height = h;
      canvas.style.width = w;
      canvas.style.height = h;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    observer.observe(column);
    observer.observe(probe);
    return () => observer.disconnect();
  }, []);

  // --- Game loop and drawing ---------------------------------------------------

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = boardWrapRef.current;
    if (!canvas || !wrap) return;

    const game = new Game({ faceCount: FACES.length });
    gameRef.current = game;
    const photos = faceImages();

    let best = Number(window.localStorage.getItem(BEST_KEY)) || 0;
    const savedName = window.localStorage.getItem(NAME_KEY) ?? "";
    let nameLoaded = false;

    let size = { w: 0, h: 0, cell: 0 };
    const measure = () => {
      const w = wrap.clientWidth;
      const cell = w / COLS;
      size = { w, h: cell * VISIBLE_ROWS, cell };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);

    let raf = 0;
    let last = performance.now();
    let lastKey = "";
    let lastClearId = game.clearId;
    let prevStatus: Status = game.status;

    const frame = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;

      // Repeat held directions
      if (game.status === "playing") {
        for (const key of Object.keys(heldRef.current) as HeldKey[]) {
          const held = heldRef.current[key]!;
          held.elapsed += dt;
          const { delay, rate } = REPEAT[key];
          let guard = 0;
          while (held.elapsed >= delay + (held.repeats + 1) * rate && guard++ < 10) {
            act(key);
            held.repeats++;
          }
        }
      }

      game.tick(dt);

      // Apply a rotate/hold pressed during the line-clear flash once the next piece appears
      if (bufferedRef.current) {
        if (game.status === "playing") {
          const buffered = bufferedRef.current;
          bufferedRef.current = null;
          act(buffered);
        } else if (game.status !== "clearing") {
          bufferedRef.current = null;
        }
      }

      if (game.status === "over" && prevStatus !== "over") {
        heldRef.current = {};
        if (game.score > best) {
          best = game.score;
          window.localStorage.setItem(BEST_KEY, String(best));
        }
      }
      prevStatus = game.status;

      if (size.cell > 0) {
        const ctx = prepareCanvas(canvas, size.w, size.h);
        if (ctx) drawBoard(ctx, game, size.cell, photos);
      }

      // A new streak bonus: play the blip once
      if (game.clearId !== lastClearId) {
        lastClearId = game.clearId;
        if (game.lastStreakBonus > 0) playStreak(game.streak);
      }

      const next = game.upcoming(3);
      const key = [
        game.clearId,
        game.status,
        game.score,
        game.lines,
        game.level,
        best,
        game.hold?.type,
        game.hold?.face,
        game.holdUsed,
        next.join(""),
      ].join("|");
      if (key !== lastKey) {
        lastKey = key;
        setHud({
          status: game.status,
          score: game.score,
          lines: game.lines,
          level: game.level,
          best,
          hold: game.hold ? { ...game.hold } : null,
          holdUsed: game.holdUsed,
          next,
          streak:
            game.lastStreakBonus > 0
              ? { id: game.clearId, count: game.streak, bonus: game.lastStreakBonus }
              : null,
        });
        if (!nameLoaded) {
          nameLoaded = true;
          setName(savedName);
        }
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Pause when the tab is hidden
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        heldRef.current = {};
        game.pause();
      }
    };
    const onBlur = () => {
      heldRef.current = {};
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      gameRef.current = null;
    };
  }, [act]);

  // --- Keyboard ---------------------------------------------------------------

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const game = gameRef.current;
      if (!game) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;

      if (e.code === "KeyM") {
        music.toggleMute();
        return;
      }

      if (game.status === "ready" || game.status === "over") {
        if (e.key === "Enter" && !target?.closest("button, a")) {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      const map: Record<string, Parameters<typeof act>[0] | undefined> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowDown: "down",
        ArrowUp: "rotateCW",
        KeyX: "rotateCW",
        KeyZ: "rotateCCW",
        Space: "drop",
        KeyC: "hold",
        ShiftLeft: "hold",
        ShiftRight: "hold",
      };
      const action = map[e.code];
      if (!action) return;
      // A game is in progress (playing, line-clear flash, or paused): game keys
      // must never scroll the page, even when there's no piece to move right now.
      e.preventDefault();
      if (e.repeat) return;

      if (game.status !== "playing" && game.status !== "clearing") return;

      // During the line-clear flash these are remembered for the next piece (see act)
      if (action === "left" || action === "right" || action === "down") press(action);
      else act(action);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") release("left");
      if (e.code === "ArrowRight") release("right");
      if (e.code === "ArrowDown") release("down");
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [act, music, press, release, startGame, togglePause]);

  // --- Swipe on the board (touch / pen) ----------------------------------------

  const onBoardPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" || gameRef.current?.status !== "playing") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipeRef.current = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, dropped: false };
  };

  const onBoardPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const swipe = swipeRef.current;
    const wrap = boardWrapRef.current;
    if (!swipe || !wrap) return;
    const cell = wrap.clientWidth / COLS;
    const steps = Math.trunc((e.clientX - swipe.x) / cell);
    while (swipe.moved < steps) {
      act("right");
      swipe.moved++;
    }
    while (swipe.moved > steps) {
      act("left");
      swipe.moved--;
    }
  };

  const onBoardPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const swipe = swipeRef.current;
    swipeRef.current = null;
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    const quick = performance.now() - swipe.t < 300;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && quick) act("rotateCW");
    else if (dy > 60 && dy > Math.abs(dx) * 1.5) act("drop");
  };

  // --- Score submission --------------------------------------------------------

  const canSubmit =
    hud.status === "over" &&
    hasToken &&
    leaderboard.status === "ready" &&
    makesBoard(hud.score, leaderboard.scores) &&
    submit.status !== "saved";

  const onSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const checked = checkName(name);
    if ("error" in checked) {
      setSubmit({ status: "error", message: checked.error });
      return;
    }
    const token = runRef.current.token;
    if (!token || submit.status === "sending") return;
    setSubmit({ status: "sending" });
    window.localStorage.setItem(NAME_KEY, checked.name);
    try {
      const result = await submitScore({
        token,
        name: checked.name,
        score: hud.score,
        lines: hud.lines,
        level: hud.level,
      });
      if (result.ok) {
        setSubmit({ status: "saved", rank: result.rank, name: checked.name });
        leaderboard.reload();
      } else {
        setSubmit({ status: "error", message: result.error });
      }
    } catch {
      setSubmit({ status: "error", message: "Couldn't reach the server. Try again." });
    }
  };

  // --- Render ------------------------------------------------------------------

  const fmt = (n: number) => numberFormat.format(n);
  const holdPieces = hud.hold ? [hud.hold] : [];
  const nextPieces = hud.next.map((type) => ({ type, face: -1 }));
  const playing = hud.status === "playing" || hud.status === "clearing";

  return (
    <div ref={rootRef} className="grid items-start gap-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
      {/* LEFT: hold + stats (desktop) */}
      <aside className="hidden flex-col items-end gap-8 lg:flex">
        <div className="rounded-xl border-4 border-white/80 px-5 py-4">
          <PiecePreview label="HOLD" pieces={holdPieces} slots={1} dim={hud.holdUsed} />
        </div>
        <div className="flex flex-col items-end gap-5 text-right">
          <Stat label="SCORE" value={fmt(hud.score)} />
          <Stat label="LEVEL" value={String(hud.level)} />
          <Stat label="LINES" value={String(hud.lines)} />
          <Stat label="YOUR BEST" value={fmt(hud.best)} />
        </div>
      </aside>

      {/* CENTER: board */}
      <div
        ref={screenProbeRef}
        aria-hidden
        className="pointer-events-none invisible fixed top-0 left-0 h-svh w-px"
      />
      <div ref={columnRef} className="flex flex-col items-center gap-3 lg:gap-4">
        {/* Compact bar (mobile / tablet) */}
        <div className="flex w-full max-w-[420px] items-center justify-between gap-3 lg:hidden">
          <PiecePreview label="HOLD" pieces={holdPieces} slots={1} dim={hud.holdUsed} compact />
          <div className="grid grid-cols-3 gap-4 text-center sm:gap-6">
            <Stat label="SCORE" value={fmt(hud.score)} />
            <Stat label="LEVEL" value={String(hud.level)} />
            <Stat label="LINES" value={String(hud.lines)} />
          </div>
          <PiecePreview label="NEXT" pieces={nextPieces} slots={1} compact />
        </div>

        <div
          ref={boardWrapRef}
          className="relative shrink-0 overflow-hidden rounded-xl border-4 border-white shadow-2xl"
          // Exact pixel size is set by the fit effect; this is only the first-paint size
          style={{ width: 240, height: 480, boxSizing: "content-box" }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Game board. Score ${hud.score}, level ${hud.level}, ${hud.lines} lines.`}
            className="block touch-none"
            onPointerDown={onBoardPointerDown}
            onPointerMove={onBoardPointerMove}
            onPointerUp={onBoardPointerUp}
            onPointerCancel={() => (swipeRef.current = null)}
          />

          {/* Overlays */}
          {/* Streak popup: stays mounted (faded out) so pausing doesn't replay it */}
          {hud.streak && (
            <div
              key={hud.streak.id}
              aria-live="polite"
              className="pointer-events-none absolute inset-x-0 top-[18%] flex animate-streak-pop flex-col items-center text-center opacity-0 motion-reduce:animate-streak-fade"
            >
              <p
                className="font-display leading-none text-hsc-cyan"
                style={{
                  fontSize: `${1.4 + Math.min(hud.streak.count, 6) * 0.2}rem`,
                  textShadow: "0 0 12px rgba(137, 255, 249, 0.8), 0 2px 0 rgba(0, 0, 0, 0.5)",
                }}
              >
                STREAK ×{hud.streak.count}
              </p>
              <p
                className="mt-1 font-mono text-lg font-semibold text-white"
                style={{ textShadow: "0 2px 4px rgba(0, 0, 0, 0.7)" }}
              >
                +{fmt(hud.streak.bonus)}
              </p>
            </div>
          )}
          {hud.status === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-hsc-navy/80 p-6 text-center backdrop-blur-sm">
              <p className="font-display text-2xl leading-tight">READY TO STACK?</p>
              <button
                type="button"
                onClick={startGame}
                className="rounded-full bg-hsc-pink px-9 py-3 font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-pink-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                START
              </button>
              <p className="font-mono text-xs text-hsc-link">or press Enter</p>
            </div>
          )}

          {hud.status === "paused" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-hsc-navy/85 p-6 text-center backdrop-blur-sm">
              <p className="font-display text-2xl">PAUSED</p>
              <button
                type="button"
                onClick={togglePause}
                className="rounded-full bg-hsc-pink px-9 py-3 font-mono font-semibold tracking-[0.04em] text-white transition-colors hover:bg-hsc-pink-dark"
              >
                RESUME
              </button>
            </div>
          )}

          {hud.status === "over" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-hsc-navy/90 p-5 text-center backdrop-blur-sm">
              <p className="font-display text-2xl">GAME OVER</p>
              <div>
                <p className="font-mono text-xs tracking-[0.16em] text-hsc-link">SCORE</p>
                <p className="font-display text-3xl tabular-nums">{fmt(hud.score)}</p>
                {hud.score > 0 && hud.score >= hud.best && (
                  <p className="mt-1 font-mono text-xs text-hsc-cyan">NEW PERSONAL BEST!</p>
                )}
              </div>

              {canSubmit && (
                <form onSubmit={onSubmitScore} className="flex w-full max-w-[240px] flex-col gap-2">
                  <label htmlFor="stacker-name" className="font-mono text-xs tracking-[0.12em] text-hsc-cyan">
                    YOU MADE THE TOP 10! ENTER YOUR NAME
                  </label>
                  <input
                    id="stacker-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="nickname"
                    autoFocus
                    className="h-11 rounded-xl border-4 border-hsc-royal bg-white px-3 text-center font-sans text-base text-hsc-ink focus:border-hsc-pink focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submit.status === "sending"}
                    className="h-11 rounded-full bg-hsc-pink font-mono text-sm font-semibold text-white hover:bg-hsc-pink-dark disabled:opacity-60"
                  >
                    {submit.status === "sending" ? "SAVING…" : "SAVE SCORE"}
                  </button>
                </form>
              )}

              {submit.status === "saved" && (
                <p role="status" className="font-sans text-sm text-hsc-cyan">
                  You&apos;re #{submit.rank} on the leaderboard!
                </p>
              )}
              {submit.status === "error" && (
                <p role="alert" className="max-w-[240px] font-sans text-sm text-hsc-pink">
                  {submit.message}
                </p>
              )}

              <button
                type="button"
                onClick={startGame}
                className="rounded-full border-2 border-white px-8 py-2.5 font-mono text-sm font-semibold transition-colors hover:bg-white hover:text-hsc-navy"
              >
                PLAY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Touch controls */}
        <div className="grid w-full max-w-[420px] grid-cols-4 gap-2 pointer-fine:hidden">
          <TouchButton label="Hold" onPress={() => act("hold")}>
            <span className="text-sm">HOLD</span>
          </TouchButton>
          <TouchButton label="Rotate left" onPress={() => act("rotateCCW")}>
            ↺
          </TouchButton>
          <TouchButton label="Rotate right" onPress={() => act("rotateCW")}>
            ↻
          </TouchButton>
          <TouchButton label="Drop" onPress={() => act("drop")} className="bg-hsc-pink/80 active:bg-hsc-pink">
            <span className="text-sm">DROP</span>
          </TouchButton>
          <TouchButton label="Move left" onPress={() => press("left")} onRelease={() => release("left")}>
            ←
          </TouchButton>
          <TouchButton label="Move down" onPress={() => press("down")} onRelease={() => release("down")}>
            ↓
          </TouchButton>
          <TouchButton label="Move right" onPress={() => press("right")} onRelease={() => release("right")}>
            →
          </TouchButton>
          <TouchButton label={hud.status === "paused" ? "Resume" : "Pause"} onPress={togglePause}>
            <span className="text-sm">{hud.status === "paused" ? "▶" : "❚❚"}</span>
          </TouchButton>
        </div>

        {/* Pause link for keyboard players (touch players have the Pause button above) */}
        <div className="hidden gap-3 pointer-fine:flex">
          {playing || hud.status === "paused" ? (
            <button
              type="button"
              onClick={togglePause}
              className="rounded-full px-5 py-2 font-mono text-xs font-semibold tracking-[0.12em] text-hsc-link hover:bg-white/10 hover:text-white"
            >
              {hud.status === "paused" ? "RESUME" : "PAUSE (P)"}
            </button>
          ) : null}
        </div>
      </div>

      {/* RIGHT: next + leaderboard */}
      <aside className="flex flex-col gap-8">
        <div className="hidden w-fit rounded-xl border-4 border-white/80 px-5 py-4 lg:block">
          <PiecePreview label="NEXT" pieces={nextPieces} slots={3} />
        </div>

        <MusicPlayer />

        <section aria-labelledby="leaderboard-title" className="w-full max-w-[420px] self-center lg:self-start">
          <h2 id="leaderboard-title" className="font-mono text-xs font-semibold tracking-[0.16em]">
            LEADERBOARD · TOP 10
          </h2>
          <div className="mt-3 rounded-xl bg-hsc-navy-deep/70 p-2 backdrop-blur-sm">
            {leaderboard.status === "loading" && <p className="p-3 font-sans text-sm text-hsc-link">Loading…</p>}
            {leaderboard.status === "disabled" && (
              <p className="p-3 font-sans text-sm text-hsc-link">
                Leaderboard coming soon. Your personal best is saved on this device.
              </p>
            )}
            {leaderboard.status === "error" && (
              <p className="p-3 font-sans text-sm text-hsc-link">Leaderboard unavailable right now.</p>
            )}
            {leaderboard.status === "ready" &&
              (leaderboard.scores.length === 0 ? (
                <p className="p-3 font-sans text-sm text-hsc-link">No scores yet. Be the first!</p>
              ) : (
                <ol className="flex flex-col">
                  {leaderboard.scores.map((entry, i) => {
                    const mine =
                      submit.status === "saved" && entry.name === submit.name && entry.score === hud.score;
                    return (
                      <li
                        key={`${entry.name}-${entry.score}-${entry.date}`}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 font-sans text-sm ${mine ? "bg-hsc-pink/30" : i % 2 === 0 ? "bg-white/5" : ""}`}
                      >
                        <span className="w-6 font-mono text-xs text-hsc-link tabular-nums">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate font-medium">{entry.name}</span>
                        <span className="font-mono tabular-nums">{fmt(entry.score)}</span>
                      </li>
                    );
                  })}
                </ol>
              ))}
          </div>
        </section>

        <div className="hidden font-mono text-xs leading-6 text-hsc-link pointer-fine:block">
          <p className="mb-1 font-semibold tracking-[0.16em] text-white">CONTROLS</p>
          <p>← → move · ↓ soft drop</p>
          <p>Space hard drop</p>
          <p>↑ / X rotate · Z rotate back</p>
          <p>C / Shift hold · P pause</p>
          <p>M mute music</p>
        </div>
      </aside>
    </div>
  );
}
