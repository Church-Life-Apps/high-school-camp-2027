"use client";

import Image from "next/image";
import PlayBar from "./PlayBar";
import { EMBED_HEIGHT, useSpotifyPlayer } from "./useSpotifyPlayer";
import { spotifyUri, type PastYear } from "./years";

const SPOTIFY_LOGIN_URL = `https://accounts.spotify.com/login?continue=${encodeURIComponent("https://open.spotify.com/")}`;

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// Circle path in a 556 × 556 box, clockwise from the left, so text reads outward.
const RING_R = 240;
const RING = `M ${278 - RING_R},278 a ${RING_R},${RING_R} 0 1,1 ${2 * RING_R},0 a ${RING_R},${RING_R} 0 1,1 ${-2 * RING_R},0`;

/**
 * Album group (layout.md §3): vinyl disc with "HSC/YY MUSIC LIST" around it,
 * album cover on top. The text ring spins while the playlist plays.
 */
function Album({ year, spinning }: { year: PastYear; spinning: boolean }) {
  const ringId = `music-ring-${year.year}`;
  return (
    <div className="relative mx-auto aspect-[504/523] w-full max-w-[504px]">
      {/* Disc: 378 × 378 at (63, 11) */}
      <div className="absolute top-[2.1%] left-[12.5%] aspect-square w-[75%] rounded-full bg-[#161616]" />

      {/* Text ring: 556 × 556 centered on the disc */}
      <svg
        aria-hidden
        viewBox="0 0 556 556"
        className={`absolute top-[-14.9%] left-[-5.16%] w-[110.3%] mix-blend-difference motion-safe:animate-spin-disc ${spinning ? "" : "[animation-play-state:paused]"}`}
      >
        <defs>
          <path id={ringId} d={RING} />
        </defs>
        <text className="font-display" fontSize="56">
          <textPath href={`#${ringId}`} textLength={2 * Math.PI * RING_R - 2} lengthAdjust="spacingAndGlyphs">
            {[0, 1].map((i) => (
              <tspan key={i}>
                <tspan fill="#999999">HSC/{year.yy} </tspan>
                <tspan fill="#c0d4e5">MUSIC LIST </tspan>
              </tspan>
            ))}
          </textPath>
        </text>
      </svg>

      {/* Album cover: 392 × 392, top at y ≈ 131 */}
      <div
        className="absolute top-[25%] left-[11.1%] aspect-square w-[77.8%] overflow-hidden rounded-lg"
        style={{ backgroundColor: year.albumBg, boxShadow: `0 12px 12px ${year.colors.shadow}40` }}
      >
        <Image
          src={year.albumCover}
          alt={`${year.title} album art, High School Camp ${year.year}`}
          fill
          sizes="(min-width: 1024px) 392px, 78vw"
          className="object-contain p-[6%]"
        />
      </div>
    </div>
  );
}

// Music List Div (layout.md §3): Life Sidebar | Main Section.
// The Play Bar controls the Spotify embed below it.
export default function YearMusic({ year }: { year: PastYear }) {
  const { colors } = year;
  const { hostRef, ready, playback, togglePlay, reload } = useSpotifyPlayer(spotifyUri(year));

  // Sign in on Spotify's own page, then rebuild the embed when the user comes
  // back so it picks up the session and plays full songs.
  function logIn() {
    window.open(SPOTIFY_LOGIN_URL, "spotify-login", "popup,width=500,height=720");
    window.addEventListener("focus", reload, { once: true });
  }
  const playing = !playback.isPaused;
  const progress = playback.duration ? playback.position / playback.duration : 0;

  return (
    <section aria-label={`${year.title} soundtrack`} className="flex flex-col lg:flex-row">
      {/* Life Sidebar: theme color + art in luminosity */}
      <div
        className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-[clamp(2.5rem,7.18vw,7.75rem)] py-28 lg:py-20"
        style={{ backgroundColor: colors.sidebar }}
      >
        <Image
          src={year.coverImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="-z-10 object-cover mix-blend-luminosity"
          style={{ opacity: colors.sidebarImageOpacity }}
        />
        <Album year={year} spinning={playing} />
      </div>

      {/* Main Section */}
      <div
        className="isolate flex flex-col justify-center gap-6 px-6 py-[clamp(4rem,9.95vw,10.75rem)] lg:w-[clamp(30rem,43.75vw,47.25rem)] lg:shrink-0 lg:pr-[clamp(2rem,7.18vw,7.75rem)] lg:pl-[clamp(2rem,4.17vw,4.5rem)]"
        style={{ backgroundColor: colors.section, color: colors.text }}
      >
        <div className="flex flex-col gap-9">
          <div className="flex flex-col gap-4">
            <h2
              className="font-display text-white uppercase mix-blend-difference"
              style={{ fontSize: `clamp(1.5rem, ${(year.soundtrackSize / 1728) * 100}vw, ${year.soundtrackSize / 16}rem)` }}
            >
              {year.title} Soundtrack
            </h2>
            <p className="font-sans leading-normal">Many years of High School Camp, many years of bangers. Press play!</p>
          </div>

          <div className="flex flex-col gap-4">
            <p className="flex flex-col">
              <span className="font-mono text-xs">PLAY :</span>
              <span className="font-sans text-2xl font-semibold">HSC/{year.yy} Playlist</span>
            </p>
            <PlayBar
              playing={playing}
              disabled={!ready}
              onToggle={togglePlay}
              progress={progress}
              time={formatTime(playback.position)}
              colors={colors.progress}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div ref={hostRef} className="overflow-hidden rounded-lg bg-[#d5d5d5]" style={{ height: EMBED_HEIGHT }} />
          <p className="font-sans text-xs leading-normal">
            Signed in to Spotify in this browser? You’ll hear full songs. Otherwise each track plays a 30-second preview.{" "}
            <button type="button" onClick={logIn} className="cursor-pointer font-semibold underline">
              Log in to Spotify
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
