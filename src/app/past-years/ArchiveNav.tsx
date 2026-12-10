import Link from "next/link";
import { FOCUS } from "../components/ui";
import { pastYearHref } from "../site";
import { PAST_YEARS, type PastYear } from "./years";

const BUTTON = "flex flex-1 flex-col justify-center gap-1 px-[clamp(1.25rem,2.08vw,2.25rem)] py-6 text-left uppercase transition-colors";

function Label({ yy, subtitle }: { yy: string; subtitle: string }) {
  return (
    <>
      <span className="font-display-expanded">HSC/{yy}</span>
      <span className="font-mono text-sm sm:text-base">{subtitle}</span>
    </>
  );
}

// HSC Archive Nav (layout.md → Hero): one button per year. The current year is
// Active, 2027 is Disabled until it happens (README Q-25).
export default function ArchiveNav({ current }: { current: PastYear }) {
  return (
    <nav aria-label="HSC archive" className="lg:w-[clamp(16rem,24.54vw,26.5rem)] lg:shrink-0">
      <ul className="grid grid-cols-2 lg:flex lg:h-full lg:flex-col">
        {PAST_YEARS.map((y) => {
          const active = y.year === current.year;
          return (
            <li key={y.year} className="flex lg:flex-1">
              <Link
                href={pastYearHref(y.year)}
                aria-current={active ? "page" : undefined}
                className={`${BUTTON} ${FOCUS} ${active ? "" : "bg-plum text-white hover:bg-plum-light"}`}
                style={active ? { backgroundColor: y.colors.archiveActive.bg, color: y.colors.archiveActive.text } : undefined}
              >
                <Label yy={y.yy} subtitle={y.title} />
              </Link>
            </li>
          );
        })}
        <li className="flex lg:flex-1">
          <span aria-disabled className={`${BUTTON} bg-[#827993] text-[#505050]`}>
            <Label yy="27" subtitle="Coming soon!" />
          </span>
        </li>
      </ul>
    </nav>
  );
}
