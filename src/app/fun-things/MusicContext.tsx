"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { TRACKS, rateForLevelsGained } from "./music";
import { getMusicSettings, updateMusicSettings, useMusicSettings } from "./musicSettings";

const RATE_EASE_MS = 1500;

export type MusicControls = {
  /** True when there are tracks to play. */
  enabled: boolean;
  /** Called by the game's Start (a user action, which browsers require before audio can play). */
  autoStart(): void;
  pauseForGame(): void;
  resumeForGame(): void;
  /** Eases the playback speed to match the game level. */
  setLevel(level: number): void;
  togglePlay(): void;
  next(): void;
  prev(): void;
  setVolume(volume: number): void;
  toggleMute(): void;
  toggleShuffle(): void;
  audio(): HTMLAudioElement | null;
};

export type MusicState = {
  playing: boolean;
  trackIndex: number;
  /** Current speed target, e.g. 1.27 */
  rate: number;
};

const noop = () => {};
const DISABLED: MusicControls = {
  enabled: false,
  autoStart: noop,
  pauseForGame: noop,
  resumeForGame: noop,
  setLevel: noop,
  togglePlay: noop,
  next: noop,
  prev: noop,
  setVolume: noop,
  toggleMute: noop,
  toggleShuffle: noop,
  audio: () => null,
};

const ControlsContext = createContext<MusicControls>(DISABLED);
const StateContext = createContext<MusicState>({ playing: false, trackIndex: -1, rate: 1 });

/** Stable controls. Using these doesn't re-render on every playback change. */
export function useMusicControls() {
  return useContext(ControlsContext);
}

export function useMusicState() {
  return useContext(StateContext);
}

function shuffled(count: number, first: number) {
  const rest = Array.from({ length: count }, (_, i) => i).filter((i) => i !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
}

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const settings = useMusicSettings();
  const [state, setState] = useState<MusicState>({ playing: false, trackIndex: -1, rate: 1 });

  // Playlist order (indices into TRACKS) and the current position in it
  const orderRef = useRef<number[]>(TRACKS.map((_, i) => i));
  const posRef = useRef(0);
  const loadedRef = useRef(false);
  const rateRef = useRef({ value: 1, frame: 0 });
  // The game's current level, and the level when the current song began
  const levelRef = useRef(1);
  const songStartLevelRef = useRef(1);

  const enabled = TRACKS.length > 0;

  // Apply volume and mute to the element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = settings.volume;
    audio.muted = settings.muted;
  }, [settings.volume, settings.muted]);

  const applyRate = useCallback((rate: number) => {
    rateRef.current.value = rate;
    const audio = audioRef.current;
    if (!audio) return;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }, []);

  const load = useCallback(
    (pos: number) => {
      const audio = audioRef.current;
      if (!audio || !enabled) return;
      posRef.current = pos;
      const index = orderRef.current[pos];
      audio.src = TRACKS[index].src;
      audio.loop = TRACKS.length === 1;
      // Each new song starts back at normal speed
      cancelAnimationFrame(rateRef.current.frame);
      songStartLevelRef.current = levelRef.current;
      applyRate(1);
      loadedRef.current = true;
      setState((s) => ({ ...s, trackIndex: index, rate: 1 }));
    },
    [applyRate, enabled],
  );

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !enabled) return;
    if (!loadedRef.current) {
      // The first song is always picked at random. With shuffle on, the rest
      // follow in a shuffled order; with it off, they follow in list order.
      const first = Math.floor(Math.random() * TRACKS.length);
      if (getMusicSettings().shuffle) {
        orderRef.current = shuffled(TRACKS.length, first);
        load(0);
      } else {
        orderRef.current = TRACKS.map((_, i) => i);
        load(first);
      }
    } else if (audio.error) {
      // The song failed to load earlier (a network hiccup, or the download was
      // dropped while the tab was in the background). The element stays broken and
      // rejects every play() until its source is set again, so reload it.
      load(posRef.current);
    }
    audio.play().catch(() => {
      // Blocked (no user action yet) or interrupted; the play button still works
    });
  }, [enabled, load]);

  const step = useCallback(
    (delta: number) => {
      const audio = audioRef.current;
      if (!audio || !enabled) return;
      const wasPlaying = !audio.paused;
      const count = orderRef.current.length;
      load((posRef.current + delta + count) % count);
      if (wasPlaying) audio.play().catch(() => {});
    },
    [enabled, load],
  );

  // Element events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.preservesPitch = true;
    (audio as HTMLAudioElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;

    const onPlay = () => setState((s) => ({ ...s, playing: true }));
    const onPause = () => setState((s) => ({ ...s, playing: false }));
    const onEnded = () => {
      // A single track loops on its own; a playlist moves on and wraps around
      if (TRACKS.length > 1) {
        const count = orderRef.current.length;
        load((posRef.current + 1) % count);
        audio.play().catch(() => {});
      }
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    const rate = rateRef.current;
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      cancelAnimationFrame(rate.frame);
    };
  }, [load]);

  const setLevel = useCallback(
    (level: number) => {
      levelRef.current = level;
      const target = rateForLevelsGained(level - songStartLevelRef.current);
      const rate = rateRef.current;
      cancelAnimationFrame(rate.frame);
      setState((s) => (s.rate === target ? s : { ...s, rate: target }));

      const from = rate.value;
      if (from === target) return;
      const started = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - started) / RATE_EASE_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        applyRate(from + (target - from) * eased);
        if (t < 1) rate.frame = requestAnimationFrame(tick);
      };
      rate.frame = requestAnimationFrame(tick);
    },
    [applyRate],
  );

  const controls = useMemo<MusicControls>(
    () => ({
      enabled,
      autoStart() {
        if (!enabled) return;
        // New game: back to normal speed right away
        cancelAnimationFrame(rateRef.current.frame);
        levelRef.current = 1;
        songStartLevelRef.current = 1;
        applyRate(1);
        setState((s) => ({ ...s, rate: 1 }));
        if (!getMusicSettings().off) play();
      },
      pauseForGame() {
        audioRef.current?.pause();
      },
      resumeForGame() {
        // Music plays during a game unless the visitor turned it off. Don't go by
        // whether it was playing at the pause: the browser may have stopped it on
        // its own first (e.g. when the tab was hidden).
        if (!getMusicSettings().off) play();
      },
      setLevel,
      togglePlay() {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.paused) {
          updateMusicSettings({ off: false });
          play();
        } else {
          updateMusicSettings({ off: true });
          audio.pause();
        }
      },
      next: () => step(1),
      prev() {
        const audio = audioRef.current;
        // Like most players: restart the song if it's a few seconds in
        if (audio && audio.currentTime > 3) audio.currentTime = 0;
        else step(-1);
      },
      setVolume(volume) {
        updateMusicSettings({ volume: Math.min(1, Math.max(0, volume)), muted: false });
      },
      toggleMute() {
        updateMusicSettings({ muted: !getMusicSettings().muted });
      },
      toggleShuffle() {
        const shuffle = !getMusicSettings().shuffle;
        updateMusicSettings({ shuffle });
        const current = orderRef.current[posRef.current] ?? 0;
        orderRef.current = shuffle ? shuffled(TRACKS.length, current) : TRACKS.map((_, i) => i);
        posRef.current = orderRef.current.indexOf(current);
      },
      audio: () => audioRef.current,
    }),
    [applyRate, enabled, play, setLevel, step],
  );

  return (
    <ControlsContext.Provider value={controls}>
      <StateContext.Provider value={state}>
        {children}
        {enabled && <audio ref={audioRef} preload="none" />}
      </StateContext.Provider>
    </ControlsContext.Provider>
  );
}
