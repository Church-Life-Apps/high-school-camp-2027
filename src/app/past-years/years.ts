import type { StaticImageData } from "next/image";

import sleeve24 from "../../../public/past-music/hsc24/sleeve.png";
import sleeve25 from "../../../public/past-music/hsc25/sleeve.jpg";
import backdrop25 from "../../../public/past-music/hsc25/backdrop.jpg";
import sleeve26 from "../../../public/past-music/hsc26/sleeve.png";
import collage26 from "../../../public/fun-things/accents/hsc26-collage.png";

// Past Years per-year theme (layout.md → "Past Years per-year theme").
// Anything not here is identical across years.
export type PastYear = {
  year: number;
  /** "24", "25", "26" */
  yy: string;
  title: string;
  verse: { text: string; ref: string };
  playlistId: string;
  /** Camp Cover + Life Sidebar background art */
  coverImage: StaticImageData;
  albumCover: StaticImageData;
  /** Solid backing behind the album art (from the previous Past Music sleeves) */
  albumBg: string;
  /** Cover title size at 1728px */
  titleSize: 96 | 72;
  /** Soundtrack title size at 1728px (2026 is 32 in the design, README Q-14) */
  soundtrackSize: 36 | 32;
  colors: {
    cover: string;
    sidebar: string;
    sidebarImageOpacity: number;
    section: string;
    box: string;
    star: string;
    text: string;
    shadow: string;
    archiveActive: { bg: string; text: string };
    scrollBar: string;
    scrollBarText: string;
    progress: { track: string; time: string; fill: string };
  };
};

export const PAST_YEARS: PastYear[] = [
  {
    year: 2024,
    yy: "24",
    title: "All Things New",
    verse: { text: "“Behold, I am making all things new.”", ref: "REVELATION 21:5" },
    playlistId: "7hy2XOMbnUDY8Stq2HIxCi",
    coverImage: sleeve24,
    albumCover: sleeve24,
    albumBg: "#fde291",
    titleSize: 96,
    soundtrackSize: 36,
    colors: {
      cover: "#ffd437",
      sidebar: "#f2c925",
      sidebarImageOpacity: 0.7,
      section: "#ffd437",
      box: "#f2c925",
      star: "#0d36da",
      text: "#000000",
      shadow: "#453700",
      archiveActive: { bg: "#ffd437", text: "#000000" },
      scrollBar: "#3f05a3",
      scrollBarText: "#ffffff",
      progress: { track: "#3f00ae", time: "#591ec2", fill: "#ffd437" },
    },
  },
  {
    year: 2025,
    yy: "25",
    title: "More Precious Than Gold",
    verse: {
      text: "“…the tested genuineness of your faith—more precious than gold that perishes though it is tested by fire…”",
      ref: "1 PETER 1:7",
    },
    playlistId: "6Gyi0rasxBhuF1VWB37TAE",
    coverImage: backdrop25,
    albumCover: sleeve25,
    albumBg: "#2a3a5b",
    titleSize: 72,
    soundtrackSize: 36,
    colors: {
      cover: "#002459",
      sidebar: "#001d47",
      sidebarImageOpacity: 0.2,
      section: "#002459",
      box: "#001d47",
      star: "#ffe2b8",
      text: "#ffffff",
      shadow: "#002459",
      archiveActive: { bg: "#002459", text: "#ffffff" },
      scrollBar: "#c0b08c",
      scrollBarText: "#eeeeee",
      progress: { track: "#c0b08c", time: "#d1c4a7", fill: "#002459" },
    },
  },
  {
    year: 2026,
    yy: "26",
    title: "Eyewitnesses of His Majesty",
    verse: {
      text: "“For we did not follow cleverly devised myths when we made known to you the power and coming of our Lord Jesus Christ, but we were eyewitnesses of His majesty.”",
      // The design says 2 Peter 1:15 (README Q-21); this verse is 1:16.
      ref: "2 PETER 1:16",
    },
    playlistId: "0so2MV6SQee8ndbmcGwFjL",
    coverImage: collage26,
    albumCover: sleeve26,
    albumBg: "#6187c5",
    titleSize: 72,
    soundtrackSize: 32,
    colors: {
      cover: "#0058ca",
      sidebar: "#004aa9",
      sidebarImageOpacity: 0.2,
      section: "#0058ca",
      box: "#004aa9",
      star: "#ffb556",
      text: "#ffffff",
      shadow: "#002453",
      archiveActive: { bg: "#0058ca", text: "#ffffff" },
      scrollBar: "#c07c1b",
      scrollBarText: "#888888",
      progress: { track: "#c07c1b", time: "#d99534", fill: "#0058ca" },
    },
  },
];

export const findPastYear = (year: string) => PAST_YEARS.find((y) => String(y.year) === year);

export const spotifyUri = (year: PastYear) => `spotify:playlist:${year.playlistId}`;
export const spotifyUrl = (year: PastYear) => `https://open.spotify.com/playlist/${year.playlistId}`;
