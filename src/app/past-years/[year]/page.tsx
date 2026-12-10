import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MainNav from "../../components/MainNav";
import Memories from "../Memories";
import YearHero from "../YearHero";
import YearMusic from "../YearMusic";
import { PAST_YEARS, findPastYear } from "../years";

// Past Years template (layout.md): one route, themed per year.
export function generateStaticParams() {
  return PAST_YEARS.map((y) => ({ year: String(y.year) }));
}

export async function generateMetadata({ params }: PageProps<"/past-years/[year]">): Promise<Metadata> {
  const year = findPastYear((await params).year);
  if (!year) return {};
  return {
    title: `${year.title} · HSC/${year.yy} Archive`,
    description: `High School Camp ${year.year}: ${year.title}. Listen to the soundtrack and look back at the memories.`,
  };
}

export default async function PastYearPage({ params }: PageProps<"/past-years/[year]">) {
  const year = findPastYear((await params).year);
  if (!year) notFound();

  return (
    <>
      <MainNav type="full" current="past-years" />
      <YearHero year={year} />
      {/* key: remount the Spotify embed when switching years */}
      <YearMusic key={year.year} year={year} />
      <Memories key={`m-${year.year}`} year={year} />
    </>
  );
}
