import { ImagePlaceholderIcon } from "../components/glyphs";

// Perk images haven't been supplied yet (README Q-13).
const PERKS = ["Free Food & Lodging!", "Activities & Worship!", "Fellowship with Young Saints!"];

// Perks Div (layout.md §5)
export default function Perks() {
  return (
    <section id="about" className="scroll-mt-4 bg-electric px-content py-[clamp(5rem,9.49vw,10.25rem)] text-white">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-9">
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="font-display text-[clamp(2rem,3.24vw,3.5rem)] uppercase">What is HSC?</h2>
          <p className="font-inter text-lg font-medium sm:text-xl">
            It is simply good for the soul. A place where you can just chill out. It’s a chill place.
          </p>
        </div>

        <ul className="grid w-full gap-5 md:grid-cols-3">
          {PERKS.map((label) => (
            <li key={label} className="flex h-[300px] flex-col overflow-hidden rounded-lg bg-perk">
              <div className="grid flex-1 place-items-center bg-white">
                <ImagePlaceholderIcon color="#e0e0e0" />
              </div>
              <p className="flex h-[124px] items-center justify-center px-[clamp(1.5rem,3.24vw,3.5rem)] text-center font-sans text-2xl leading-normal font-semibold text-balance">
                {label}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
