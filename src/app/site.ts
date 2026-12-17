// Shared site content. Links without a designed page yet point to "#".

export const REGISTER_HREF = "#";
export const SUBMIT_PHOTO_HREF = "#";
// Small group leaders sign in here to upload photos and challenge entries
export const LEADERS_HREF = "/upload";
export const LEADERBOARD_HREF = "/standings";

// June 30, 2027, 7 PM Eastern
export const CAMP_START = new Date("2027-06-30T19:00:00-04:00");

export const LATEST_PAST_YEAR = 2026;
export const pastYearHref = (year: number) => `/past-years/${year}`;

export type SiteLink = { label: string; href: string };

export type NavTileId = "past-years" | "fun-things" | "about" | "leaderboard" | "leaders";

// Main Nav Buttons (components.md). Colors are per tile: default, then hover/active.
export const NAV_TILES: (SiteLink & { id: NavTileId; className: string })[] = [
  {
    id: "past-years",
    label: "Past Years",
    href: pastYearHref(LATEST_PAST_YEAR),
    className: "bg-cyan text-black hover:bg-oxblood hover:text-white aria-[current=page]:bg-oxblood aria-[current=page]:text-white",
  },
  {
    id: "fun-things",
    label: "Fun Things",
    href: "/fun-things",
    className: "bg-yellow text-black hover:bg-indigo hover:text-white aria-[current=page]:bg-indigo aria-[current=page]:text-white",
  },
  {
    id: "about",
    label: "About HSC",
    href: "/#about",
    className: "bg-pink text-black hover:bg-forest hover:text-white aria-[current=page]:bg-forest aria-[current=page]:text-white",
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    href: LEADERBOARD_HREF,
    className: "bg-lime text-black hover:bg-indigo hover:text-white aria-[current=page]:bg-indigo aria-[current=page]:text-white",
  },
  {
    id: "leaders",
    label: "SG Leaders",
    href: LEADERS_HREF,
    className: "bg-white text-black hover:bg-oxblood hover:text-white aria-[current=page]:bg-oxblood aria-[current=page]:text-white",
  },
];

export const FOOTER_COLUMNS: { heading: string; links: SiteLink[] }[] = [
  {
    heading: "PAST YEARS",
    links: [
      { label: "All Things New", href: pastYearHref(2024) },
      { label: "More Precious Than Gold", href: pastYearHref(2025) },
      { label: "Eyewitnesses of His Majesty", href: pastYearHref(2026) },
    ],
  },
  {
    heading: "FUN THINGS",
    links: [
      { label: "Bible Trivia", href: "#" },
      { label: "Digital Stickers", href: "/fun-things" },
    ],
  },
  {
    heading: "ABOUT HSC",
    links: [
      { label: "What is HSC?", href: "/#about" },
      { label: "FAQ", href: "#" },
    ],
  },
];

export const FOOTER_BOTTOM_LINKS: SiteLink[] = [
  { label: "Home", href: "/" },
  { label: "For Serving Ones", href: "#" },
  { label: "Contact Us", href: "#" },
];

export const BANNER_SEGMENTS = [
  { tag: "/24", text: "ALL THINGS NEW" },
  { tag: "/25", text: "MORE PRECIOUS THAN GOLD" },
  { tag: "/26", text: "EYEWITNESSES OF HIS MAJESTY" },
  { tag: "/27", text: "TO BE ANNOUNCED", current: true },
];
