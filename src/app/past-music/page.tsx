import type { Metadata } from "next";
import Banner from "../components/Banner";
import MusicStage from "./MusicStage";
import { pastMusicFontVariables } from "./fonts";

export const metadata: Metadata = {
  title: "Past Music · HSC/27",
  description: "Listen to the playlists from High School Camp 2024, 2025 and 2026.",
};

export default function PastMusicPage() {
  return (
    <div className={pastMusicFontVariables}>
      <MusicStage />
      <Banner />
    </div>
  );
}
