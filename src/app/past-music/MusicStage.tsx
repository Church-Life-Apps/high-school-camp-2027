"use client";

import Image from "next/image";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { PAST_YEARS, spotifyUri, spotifyUrl, type PastYear } from "./years";
import { EMBED_HEIGHT, useSpotifyPlayer } from "./useSpotifyPlayer";

// Open on the most recent year.
const DEFAULT_INDEX = PAST_YEARS.length - 1;

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function themeVars(year: PastYear) {
  const c = year.colors;
  return {
    "--pm-bg": c.bg,
    "--pm-fg": c.fg,
    "--pm-title": c.title,
    "--pm-accent": c.accent,
    "--pm-on-accent": c.onAccent,
    "--pm-label": c.label,
    "--pm-on-label": c.onLabel,
  } as CSSProperties;
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="ml-1 size-7 sm:size-8" fill="currentColor">
      <path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-7 sm:size-8" fill="currentColor">
      <rect x="5" y="4" width="5" height="16" rx="1.2" />
      <rect x="14" y="4" width="5" height="16" rx="1.2" />
    </svg>
  );
}

/** Album sleeve with a vinyl record that slides out and spins while playing. */
function Record({ year, spinning }: { year: PastYear; spinning: boolean }) {
  return (
    <div className="relative mx-auto aspect-[1.3/1] w-full max-w-[620px]">
      {/* Record: outer div slides in on year change, inner div spins */}
      <div key={`vinyl-${year.id}`} className="absolute top-[3%] left-[27.7%] aspect-square h-[94%] motion-safe:animate-vinyl-in">
        <div
          className={`relative size-full rounded-full bg-vinyl shadow-2xl motion-safe:animate-spin-slow ${spinning ? "" : "[animation-play-state:paused]"}`}
        >
          <div className="absolute inset-[32%] flex flex-col items-center justify-center gap-[6%] rounded-full bg-(--pm-label) text-(--pm-on-label) transition-colors duration-700">
            <span className="font-logo text-[clamp(0.55rem,1.1vw,1rem)]">{year.tag}</span>
            <span className="size-[9%] rounded-full bg-[#0c0c0c]" />
            <span className="font-mono text-[clamp(0.5rem,0.8vw,0.75rem)] tracking-[0.2em]">{year.year}</span>
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-vinyl-sheen" />
      </div>

      {/* Sleeve */}
      <div
        key={`sleeve-${year.id}`}
        className="absolute top-0 left-0 aspect-square h-full overflow-hidden rounded-md shadow-2xl motion-safe:animate-fade-in"
        style={{ backgroundColor: year.colors.sleeve }}
      >
        <Image
          src={year.sleeve}
          alt={`${year.title} artwork, High School Camp ${year.year}`}
          fill
          sizes="(min-width: 768px) 480px, 75vw"
          className="object-contain p-[6%]"
        />
      </div>
    </div>
  );
}

export default function MusicStage() {
  const [index, setIndex] = useState(DEFAULT_INDEX);
  const year = PAST_YEARS[index];
  const { hostRef, ready, playback, load, togglePlay } = useSpotifyPlayer(spotifyUri(PAST_YEARS[DEFAULT_INDEX]));
  const playing = !playback.isPaused;
  const progress = playback.duration ? (playback.position / playback.duration) * 100 : 0;

  const select = (i: number) => {
    if (i === index) return;
    setIndex(i);
    load(spotifyUri(PAST_YEARS[i]));
  };

  // Left/right arrows move between year tabs.
  const onTabKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + PAST_YEARS.length) % PAST_YEARS.length;
    select(next);
    document.getElementById(`pm-tab-${PAST_YEARS[next].id}`)?.focus();
  };

  return (
    <div style={themeVars(year)} className="bg-(--pm-bg) text-(--pm-fg) transition-colors duration-700">
      {/* HEADER */}
      <section className="relative overflow-hidden px-page pt-[clamp(7.5rem,10vw,10rem)] pb-[clamp(2.5rem,4vw,4rem)]">
        {PAST_YEARS.map((y, i) => (
          <Image
            key={y.id}
            src={y.backdrop}
            alt=""
            fill
            sizes="100vw"
            preload={i === DEFAULT_INDEX}
            className={`object-cover transition-opacity duration-700 ${i === index ? "opacity-45" : "opacity-0"}`}
          />
        ))}
        {/* Fades the artwork into the year's background color */}
        <div
          aria-hidden
          className="absolute inset-0 bg-(--pm-bg) transition-colors duration-700"
          style={{
            maskImage: "linear-gradient(to bottom, rgb(0 0 0 / 0.35), rgb(0 0 0 / 0.7) 55%, #000 95%)",
          }}
        />

        <div className="relative mx-auto max-w-[1408px]">
          <p className="font-mono text-xs font-medium tracking-[0.16em] sm:text-sm">THE HSC ARCHIVE · 2024 – 2026</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,9.5vw,10rem)] leading-[0.9]">PAST MUSIC</h1>
          <p className="mt-6 max-w-xl font-sans text-base font-medium sm:text-lg">
            Three summers, three soundtracks. Pick a year, press play, and relive camp.
          </p>

          {/* Year switcher */}
          <div role="tablist" aria-label="Camp year" className="mt-10 grid max-w-[880px] grid-cols-3 gap-3 sm:mt-12 sm:gap-6">
            {PAST_YEARS.map((y, i) => {
              const selected = i === index;
              return (
                <button
                  key={y.id}
                  id={`pm-tab-${y.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="pm-stage"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={onTabKeyDown}
                  className={`group min-w-0 text-left transition duration-300 focus-visible:outline-none ${selected ? "-translate-y-1" : "opacity-60 hover:opacity-100"}`}
                >
                  <div
                    className={`relative aspect-square overflow-hidden rounded-md shadow-xl ring-4 transition group-focus-visible:ring-(--pm-fg) ${selected ? "ring-(--pm-accent)" : "ring-transparent"}`}
                    style={{ backgroundColor: y.colors.sleeve }}
                  >
                    <Image src={y.sleeve} alt="" fill sizes="(min-width: 1024px) 280px, 30vw" className="object-contain p-[6%]" />
                  </div>
                  <p className="mt-3 font-logo text-[10px] sm:text-sm">{y.tag}</p>
                  <p className="mt-1 hidden text-base leading-tight sm:block lg:text-xl" style={y.titleStyle}>
                    {y.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* STAGE */}
      <section
        id="pm-stage"
        role="tabpanel"
        aria-labelledby={`pm-tab-${year.id}`}
        className="px-page pt-[clamp(1.5rem,3vw,3rem)] pb-[clamp(4rem,8vw,8rem)]"
      >
        <div className="mx-auto grid max-w-[1408px] items-start gap-12 lg:grid-cols-2 lg:gap-20">
          {/* On desktop the record stays in view while the right column scrolls */}
          <div className="w-full max-w-[620px] justify-self-center lg:sticky lg:top-28">
            <Record year={year} spinning={playing} />
          </div>

          <div className="flex min-w-0 flex-col gap-6" style={year.bodyStyle}>
            <div key={`info-${year.id}`} className="motion-safe:animate-fade-in">
              <p className="font-logo text-xs sm:text-sm">
                {year.tag} · {year.year}
              </p>
              <h2
                className="mt-3 text-[clamp(2.5rem,5vw,5.5rem)] leading-[0.95] text-(--pm-title) transition-colors duration-700"
                style={year.titleStyle}
              >
                {year.title}
              </h2>
              <blockquote className="mt-5 max-w-xl text-base sm:text-lg">
                <p>{year.verse.text}</p>
                <footer className="mt-2 font-mono text-xs tracking-[0.16em]">{year.verse.ref}</footer>
              </blockquote>
            </div>

            {/* Custom controls, synced with the embed */}
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!ready}
                aria-label={`${playing ? "Pause" : "Play"} the ${year.tag} playlist`}
                className="flex size-16 shrink-0 items-center justify-center rounded-full bg-(--pm-accent) text-(--pm-on-accent) shadow-lg transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--pm-fg) disabled:opacity-50 disabled:hover:scale-100 sm:size-20"
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>

              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs font-medium tracking-[0.16em]" aria-live="polite">
                  {!ready ? "LOADING PLAYER…" : playback.isBuffering ? "LOADING…" : playing ? "NOW PLAYING" : "PRESS PLAY"}
                </p>
                <p className="mt-1 truncate text-lg font-medium">{year.tag} Playlist</p>
                <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-(--pm-fg)/20">
                  <div className="h-full rounded-full bg-(--pm-accent)" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-xs tabular-nums">
                  <span>{formatTime(playback.position)}</span>
                  <span>{formatTime(playback.duration)}</span>
                </div>
              </div>
            </div>

            {/* Spotify embed (the hook mounts the iframe in here) */}
            <div
              ref={hostRef}
              className="overflow-hidden rounded-xl bg-black/15 [&_iframe]:block"
              style={{ minHeight: EMBED_HEIGHT }}
            />

            <p className="text-sm">
              Signed in to Spotify in this browser? You&apos;ll hear full songs. Otherwise each track plays a 30-second
              preview.{" "}
              <a
                href={spotifyUrl(year)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold whitespace-nowrap underline underline-offset-4"
              >
                Open in Spotify ↗
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
