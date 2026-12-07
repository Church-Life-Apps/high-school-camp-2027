"use client";

import { useSyncExternalStore } from "react";

// Music settings remembered in localStorage. Read through useSyncExternalStore so
// the server render uses the defaults and the browser picks up saved values.

export type MusicSettings = {
  /** 0 to 1 */
  volume: number;
  muted: boolean;
  /** The visitor paused the music themselves, so don't auto-start it. */
  off: boolean;
  shuffle: boolean;
};

// v2: shuffle became on by default. Older saved settings (which stored shuffle: false)
// are read from OLD_KEY for volume, mute and on/off only.
const KEY = "hsc-stacker-music-v2";
const OLD_KEY = "hsc-stacker-music";
const DEFAULTS: MusicSettings = { volume: 0.6, muted: false, off: false, shuffle: true };

let cache: MusicSettings | null = null;
const listeners = new Set<() => void>();

function read(): MusicSettings {
  if (cache) return cache;
  try {
    const current = window.localStorage.getItem(KEY);
    const old = current ? null : window.localStorage.getItem(OLD_KEY);
    const saved = JSON.parse(current ?? old ?? "{}");
    const volume = Number(saved.volume);
    cache = {
      volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULTS.volume,
      muted: saved.muted === true,
      off: saved.off === true,
      shuffle: current && typeof saved.shuffle === "boolean" ? saved.shuffle : DEFAULTS.shuffle,
    };
  } catch {
    cache = DEFAULTS;
  }
  return cache;
}

export function getMusicSettings(): MusicSettings {
  return typeof window === "undefined" ? DEFAULTS : read();
}

export function updateMusicSettings(patch: Partial<MusicSettings>) {
  cache = { ...read(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage can be full or blocked; the setting still applies for this visit
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMusicSettings() {
  return useSyncExternalStore(subscribe, read, () => DEFAULTS);
}

// iPhones and iPads ignore volume changes from web pages (only the hardware
// buttons work), so the slider is hidden there.
let volumeSupported: boolean | null = null;
function detectVolumeSupport() {
  if (volumeSupported === null) {
    const probe = document.createElement("audio");
    probe.volume = 0.5;
    volumeSupported = probe.volume === 0.5;
  }
  return volumeSupported;
}

export function useVolumeSupported() {
  return useSyncExternalStore(
    () => () => {},
    detectVolumeSupport,
    () => true,
  );
}
