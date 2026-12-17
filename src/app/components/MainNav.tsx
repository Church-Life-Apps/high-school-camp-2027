import Link from "next/link";
import Logo from "./Logo";
import { FOCUS } from "./ui";
import { NAV_TILES, REGISTER_HREF, type NavTileId } from "../site";

type MainNavProps = {
  /** Minimal = tiles only (homepage, under the countdown). Full = logo + tiles + REGISTER (top of other pages). */
  type?: "minimal" | "full";
  /** Tile for the current section: shown in its hover colors with aria-current. */
  current?: NavTileId;
};

function Tiles({ current, stackBelow }: { current?: NavTileId; stackBelow: "md" | "lg" }) {
  const row = stackBelow === "md" ? "md:flex-row" : "lg:flex-row";
  return (
    <ul className={`flex min-w-0 flex-1 flex-col ${row}`}>
      {NAV_TILES.map((tile) => (
        <li key={tile.id} className="min-w-0 flex-1">
          <Link
            href={tile.href}
            aria-current={tile.id === current ? "page" : undefined}
            className={`flex h-[61px] items-center justify-between gap-4 overflow-hidden px-6 transition-colors ${FOCUS} ${tile.className}`}
          >
            <span className="truncate font-mono text-[clamp(1.125rem,1.39vw,1.5rem)] font-medium uppercase">{tile.label}</span>
            <span aria-hidden className="font-inter text-2xl font-medium">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Main Navigation (components.md). Scrolls with the page; not fixed.
export default function MainNav({ type = "full", current }: MainNavProps) {
  if (type === "minimal") {
    return (
      <nav aria-label="Main">
        <Tiles current={current} stackBelow="md" />
      </nav>
    );
  }

  return (
    <nav aria-label="Main" className="flex flex-wrap bg-logo-navy lg:flex-nowrap">
      <Link
        href="/"
        aria-label="HSC home"
        className={`flex h-[61px] items-center bg-logo-navy pt-4 pr-6 pb-4 pl-7 text-white ${FOCUS}`}
      >
        <Logo className="text-[22px]" />
      </Link>

      {/* On small screens REGISTER sits next to the logo and the tiles stack below. */}
      <Link
        href={REGISTER_HREF}
        className={`order-2 ml-auto flex h-[61px] items-center bg-black px-6 font-display text-[clamp(1rem,1.16vw,1.25rem)] whitespace-nowrap text-white uppercase lg:order-3 lg:ml-0 ${FOCUS}`}
      >
        Register
      </Link>

      <div className="order-3 flex w-full lg:order-2 lg:w-auto lg:flex-1">
        <Tiles current={current} stackBelow="lg" />
      </div>
    </nav>
  );
}
