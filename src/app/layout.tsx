import type { Metadata } from "next";
import { Inter, Syncopate, Ubuntu_Sans, Ubuntu_Sans_Mono } from "next/font/google";
import "./globals.css";
import SiteFooter from "./components/SiteFooter";

const ubuntuSans = Ubuntu_Sans({
  variable: "--font-ubuntu-sans",
  subsets: ["latin"],
});

const ubuntuMono = Ubuntu_Sans_Mono({
  variable: "--font-ubuntu-mono",
  subsets: ["latin"],
});

// Arrow glyphs and the Perks lead text
const inter = Inter({
  variable: "--font-inter-sans",
  subsets: ["latin"],
});

// Stand-in for Comba (Bold Ultra Wide)
const syncopate = Syncopate({
  variable: "--font-syncopate",
  subsets: ["latin"],
  weight: "700",
});

export const metadata: Metadata = {
  title: "High School Camp 2027",
  description: "A week of worship, friendship, and fun. June 30th – July 4th, 2027.",
};

// Each page renders its own <MainNav />: the homepage puts it below the
// countdown, every other page puts it at the top.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${ubuntuSans.variable} ${ubuntuMono.variable} ${inter.variable} ${syncopate.variable} antialiased`}
    >
      <head>
        {/* Adobe Fonts kit: Bacalar Expanded / Extra Expanded / Ultra Expanded (see the font-display* utilities in globals.css) */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/dbo5tmx.css" />
      </head>
      <body className="overflow-x-clip font-sans">
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
