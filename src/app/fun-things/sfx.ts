"use client";

import { getMusicSettings } from "./musicSettings";

// Small sound effects for the game, synthesized with Web Audio (no files needed).
// They follow the music player's volume and mute settings.

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Plays square-wave notes one after another; the last one rings a little longer. */
function playNotes(notes: number[], step: number, lastLength: number) {
  const { volume, muted } = getMusicSettings();
  if (muted || volume <= 0) return;
  const ac = audioContext();
  if (!ac) return;

  const peak = 0.18 * volume;
  const start = ac.currentTime + 0.01;

  notes.forEach((freq, i) => {
    const t = start + i * step;
    const length = i === notes.length - 1 ? lastLength : 0.12;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  });
}

/** A quick rising chime: C5, E5, G5, C6. */
export function playLevelUp() {
  playNotes([523.25, 659.25, 783.99, 1046.5], 0.07, 0.3);
}

/** A short two-note blip that climbs a semitone higher with each streak step. */
export function playStreak(count: number) {
  const base = 587.33 * Math.pow(2, (Math.min(count, 10) - 2) / 12); // D5 at ×2
  playNotes([base, base * 1.5], 0.06, 0.16);
}
