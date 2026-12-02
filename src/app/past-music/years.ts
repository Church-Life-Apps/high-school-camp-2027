import type { CSSProperties } from "react";
import type { StaticImageData } from "next/image";

import sleeve24 from "../../../public/past-music/hsc24/sleeve.png";
import backdrop24 from "../../../public/past-music/hsc24/backdrop.png";
import sleeve25 from "../../../public/past-music/hsc25/sleeve.jpg";
import backdrop25 from "../../../public/past-music/hsc25/backdrop.jpg";
import sleeve26 from "../../../public/past-music/hsc26/sleeve.png";
import backdrop26 from "../../../public/past-music/hsc26/backdrop.jpg";

export type PastYear = {
  id: string;
  year: number;
  tag: string;
  title: string;
  verse: { text: string; ref: string };
  playlistId: string;
  sleeve: StaticImageData;
  backdrop: StaticImageData;
  colors: {
    bg: string; // page background
    fg: string; // body text
    title: string; // theme title
    accent: string; // play button, progress, selected ring
    onAccent: string; // icon/text on accent
    label: string; // record center label
    onLabel: string; // text on record label
    sleeve: string; // behind the artwork
  };
  titleStyle: CSSProperties;
  bodyStyle: CSSProperties;
};

// Colors and type come from each year's visual identity guidelines.
export const PAST_YEARS: PastYear[] = [
  {
    id: "hsc24",
    year: 2024,
    tag: "HSC/24",
    title: "ALL THINGS NEW",
    verse: { text: "“Behold, I am making all things new.”", ref: "REVELATION 21:5" },
    playlistId: "7hy2XOMbnUDY8Stq2HIxCi",
    sleeve: sleeve24,
    backdrop: backdrop24,
    colors: {
      bg: "#64a6d3",
      fg: "#000000",
      title: "#000000",
      accent: "#000000",
      onAccent: "#fde291",
      label: "#24965f",
      onLabel: "#fde291",
      sleeve: "#fde291",
    },
    titleStyle: { fontFamily: "var(--font-asul), serif", fontWeight: 700 },
    bodyStyle: { fontFamily: "var(--font-geologica), sans-serif", fontWeight: 300 },
  },
  {
    id: "hsc25",
    year: 2025,
    tag: "HSC/25",
    title: "more precious than gold",
    verse: {
      text: "“…the tested genuineness of your faith—more precious than gold that perishes though it is tested by fire…”",
      ref: "1 PETER 1:7",
    },
    playlistId: "6Gyi0rasxBhuF1VWB37TAE",
    sleeve: sleeve25,
    backdrop: backdrop25,
    colors: {
      bg: "#702c37",
      fg: "#e8d4b9",
      title: "#f2b03f",
      accent: "#f2b03f",
      onAccent: "#702c37",
      label: "#d64b34",
      onLabel: "#e8d4b9",
      sleeve: "#2a3a5b",
    },
    titleStyle: { fontFamily: "var(--font-instrument-serif), serif", fontWeight: 400 },
    bodyStyle: { fontFamily: "var(--font-inter), sans-serif", fontWeight: 300 },
  },
  {
    id: "hsc26",
    year: 2026,
    tag: "HSC/26",
    title: "Eyewitnesses of His Majesty",
    verse: { text: "“For we did not follow cleverly devised myths when we made known to you the power and coming of our Lord Jesus Christ, but we were eyewitnesses of His majesty.”", ref: "2 PETER 1:16" },
    playlistId: "0so2MV6SQee8ndbmcGwFjL",
    sleeve: sleeve26,
    backdrop: backdrop26,
    colors: {
      bg: "#3375af",
      fg: "#ffffff",
      title: "#fcd645",
      accent: "#fcd645",
      onAccent: "#6c394e",
      label: "#7f993c",
      onLabel: "#ffffff",
      sleeve: "#6187c5",
    },
    titleStyle: { fontFamily: "var(--font-avara), serif", fontWeight: 700, fontStyle: "italic" },
    bodyStyle: { fontFamily: "var(--font-inter-tight), sans-serif", fontWeight: 400 },
  },
];

export const spotifyUri = (year: PastYear) => `spotify:playlist:${year.playlistId}`;
export const spotifyUrl = (year: PastYear) => `https://open.spotify.com/playlist/${year.playlistId}`;
