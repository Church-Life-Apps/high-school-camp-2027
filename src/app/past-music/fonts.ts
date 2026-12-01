import { Asul, Geologica, Instrument_Serif, Inter, Inter_Tight } from "next/font/google";
import localFont from "next/font/local";

// Each past year's identity fonts, from design/past-music/*/ guidelines.
// They're only loaded on the Past Music page.

// HSC/24: Asul Bold (titles), Geologica Light (body)
const asul = Asul({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-asul" });
const geologica = Geologica({ subsets: ["latin"], variable: "--font-geologica" });

// HSC/25: Instrument Serif (headlines), Inter Light (body)
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// HSC/26: Avara Bold Italic (headlines, open-source from Velvetyne), Inter Tight (body)
const avara = localFont({
  src: "./fonts/Avara-BoldItalic.otf",
  weight: "700",
  style: "italic",
  variable: "--font-avara",
});
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });

export const pastMusicFontVariables = [asul, geologica, instrumentSerif, inter, avara, interTight]
  .map((font) => font.variable)
  .join(" ");
