"use client";

import { useEffect, useState } from "react";
import { TRACKS } from "./music";
import { useMusicControls, useMusicState } from "./MusicContext";
import { useMusicSettings, useVolumeSupported } from "./musicSettings";

const iconClass = "size-5";

function Icon({ name }: { name: "play" | "pause" | "prev" | "next" | "shuffle" | "volume" | "muted" }) {
  const paths: Record<typeof name, React.ReactNode> = {
    play: <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />,
    pause: (
      <g fill="currentColor">
        <rect x="6" y="5" width="4.5" height="14" rx="1" />
        <rect x="13.5" y="5" width="4.5" height="14" rx="1" />
      </g>
    ),
    prev: <path d="M7 6v12M18 6.5v11a.8.8 0 0 1-1.2.7L9 12.7a.8.8 0 0 1 0-1.4l7.8-5.5a.8.8 0 0 1 1.2.7Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
    next: <path d="M17 6v12M6 6.5v11a.8.8 0 0 0 1.2.7l7.8-5.5a.8.8 0 0 0 0-1.4L7.2 5.8A.8.8 0 0 0 6 6.5Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
    shuffle: (
      <path d="M3 7h3.5c4 0 5 10 9 10H21m0 0-3-3m3 3-3 3M3 17h3.5c1.6 0 2.7-1.6 3.6-3.6M21 7h-5.5c-1.6 0-2.7 1.6-3.6 3.6M21 7l-3-3m3 3-3 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    ),
    volume: (
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
      </g>
    ),
    muted: (
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        <path d="m16 9.5 5 5m0-5-5 5" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={iconClass}>
      {paths[name]}
    </svg>
  );
}

function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span aria-hidden className="flex h-4 items-end gap-[3px]">
      {[0, -0.4, -0.8].map((delay) => (
        <span
          key={delay}
          className={`w-[3px] origin-bottom rounded-sm bg-hsc-cyan ${playing ? "h-full motion-safe:animate-eq" : "h-1"}`}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

const buttonClass =
  "flex size-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white disabled:opacity-40";

export default function MusicPlayer() {
  const music = useMusicControls();
  const { playing, trackIndex, rate } = useMusicState();
  const settings = useMusicSettings();
  const volumeSupported = useVolumeSupported();
  const [progress, setProgress] = useState(0);

  // Progress bar from the audio element's own events
  useEffect(() => {
    const audio = music.audio();
    if (!audio) return;
    const update = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("emptied", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("emptied", update);
    };
  }, [music]);

  if (!music.enabled) return null;

  // -1 until the first (random) song is picked
  const track = trackIndex >= 0 ? TRACKS[trackIndex] : null;
  const many = TRACKS.length > 1;
  const volumePercent = Math.round(settings.volume * 100);
  const silent = settings.muted || settings.volume === 0;
  const rateLabel = `${rate.toFixed(2).replace(/0$/, "")}×`;

  return (
    <section
      aria-label="Music player"
      // After a mouse or touch click, give the keyboard back to the game (arrows, Space)
      onPointerUp={() => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active.closest("[aria-label='Music player']")) active.blur();
      }}
      className="w-full max-w-[420px] self-center rounded-xl bg-hsc-navy-deep/70 p-4 backdrop-blur-sm lg:self-start"
    >
      <div className="flex items-center gap-3">
        <Equalizer playing={playing} />
        <span className="font-mono text-xs font-semibold tracking-[0.16em]">
          {playing ? "NOW PLAYING" : "MUSIC"}
        </span>
        {rate > 1 && (
          <span
            key={rate}
            title="The music speeds up as the levels go up, and starts over at normal speed with each new song"
            className="ml-auto rounded-full bg-hsc-pink px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums motion-safe:animate-fade-in"
          >
            {rateLabel}
          </span>
        )}
      </div>

      <p className="mt-2 truncate font-sans text-sm font-semibold" title={track?.title}>
        {track ? (
          <>
            {track.title}
            {track.artist && <span className="font-normal text-hsc-link"> · {track.artist}</span>}
          </>
        ) : (
          <span className="font-normal text-hsc-link">
            {TRACKS.length} {TRACKS.length === 1 ? "song" : "songs"} · starts when you press Start
          </span>
        )}
      </p>

      <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-hsc-cyan" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="mt-3 flex items-center gap-1">
        {many && (
          <button type="button" className={buttonClass} onClick={music.prev} aria-label="Previous song">
            <Icon name="prev" />
          </button>
        )}
        <button
          type="button"
          onClick={music.togglePlay}
          aria-label={playing ? "Pause music" : "Play music"}
          className="flex size-10 items-center justify-center rounded-full bg-hsc-pink text-white transition-colors hover:bg-hsc-pink-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Icon name={playing ? "pause" : "play"} />
        </button>
        {many && (
          <>
            <button type="button" className={buttonClass} onClick={music.next} aria-label="Next song">
              <Icon name="next" />
            </button>
            <button
              type="button"
              onClick={music.toggleShuffle}
              aria-label="Shuffle"
              aria-pressed={settings.shuffle}
              className={`${buttonClass} ${settings.shuffle ? "text-hsc-cyan" : "text-white/60"}`}
            >
              <Icon name="shuffle" />
            </button>
          </>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            className={buttonClass}
            onClick={music.toggleMute}
            aria-label={silent ? "Unmute music (M)" : "Mute music (M)"}
            aria-pressed={settings.muted}
          >
            <Icon name={silent ? "muted" : "volume"} />
          </button>
          {volumeSupported && (
            <label className="flex items-center">
              <span className="sr-only">Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={settings.muted ? 0 : volumePercent}
                onChange={(e) => music.setVolume(Number(e.target.value) / 100)}
                aria-valuetext={`Volume ${settings.muted ? 0 : volumePercent}%`}
                className="w-24 cursor-pointer accent-hsc-pink sm:w-28"
              />
            </label>
          )}
        </div>
      </div>
    </section>
  );
}
