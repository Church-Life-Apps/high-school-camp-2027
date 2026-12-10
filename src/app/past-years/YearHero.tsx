import Image from "next/image";
import ArchiveNav from "./ArchiveNav";
import type { PastYear } from "./years";

// Past Years Hero (layout.md §2): archive nav | Camp Cover. 570px tall at 1728px.
export default function YearHero({ year }: { year: PastYear }) {
  const { colors } = year;

  return (
    <section className="flex flex-col lg:h-[clamp(30rem,32.99vw,35.625rem)] lg:flex-row">
      <ArchiveNav current={year} />

      {/* Camp Cover: theme color + art at 40% in multiply */}
      <div
        className="relative isolate flex min-h-[420px] flex-1 flex-col justify-end gap-6 overflow-hidden py-[clamp(2.5rem,4.17vw,4.5rem)] pr-[clamp(1.5rem,12.96vw,14rem)] pl-[clamp(1.5rem,4.86vw,5.25rem)]"
        style={{ backgroundColor: colors.cover }}
      >
        <Image
          src={year.coverImage}
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 75vw, 100vw"
          className="-z-10 object-cover object-right opacity-40 mix-blend-multiply"
        />

        <p className="font-mono text-white mix-blend-difference">HSC ARCHIVE — {year.year}</p>
        <h1
          className="font-display leading-none text-white uppercase mix-blend-difference"
          style={{ fontSize: `clamp(2.25rem, ${(year.titleSize / 1728) * 100}vw, ${year.titleSize / 16}rem)` }}
        >
          {year.title}
        </h1>
        <figure className="flex flex-col gap-2" style={{ color: colors.text }}>
          <blockquote className="font-sans text-[clamp(1.125rem,1.39vw,1.5rem)] leading-normal font-semibold italic">
            {year.verse.text}
          </blockquote>
          <figcaption className="font-mono uppercase">{year.verse.ref}</figcaption>
        </figure>
      </div>
    </section>
  );
}
