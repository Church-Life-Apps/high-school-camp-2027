import Image from "next/image";
import Link from "next/link";
import Badge from "../components/Badge";
import { FOCUS } from "../components/ui";
import { REGISTER_HREF } from "../site";
import heroImage from "../../../public/images/hsc2024field.png";

const BRACKET = "absolute size-4 border-cyan";

// Hero Div (layout.md §2): 798px tall at 1728px, content bottom-aligned.
export default function Hero() {
  return (
    <section className="relative isolate flex h-[clamp(34rem,46.18vw,49.875rem)] flex-col justify-end px-content py-[clamp(2.5rem,4.17vw,4.5rem)]">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <Image src={heroImage} alt="" fill preload sizes="100vw" placeholder="blur" className="object-cover" />
      </div>

      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start gap-14">
        <h1 className="font-display text-[clamp(2.5rem,5.56vw,6rem)] leading-none text-cyan uppercase mix-blend-hard-light">
          <span className="block">High</span>
          <span className="block">School</span>
          <span className="block">Camp 2027</span>
        </h1>
        <Link
          href={REGISTER_HREF}
          className={`rounded bg-cyan px-8 py-4 font-display text-[clamp(1.125rem,1.39vw,1.5rem)] text-black uppercase ${FOCUS}`}
        >
          Register now
        </Link>
      </div>

      {/* Arrow Animation: corner brackets + bobbing arrow */}
      <Link
        href="#about"
        aria-label="Scroll to What is HSC?"
        className={`absolute right-[clamp(1.5rem,2.78vw,3rem)] bottom-[clamp(1.5rem,2.78vw,3rem)] hidden size-[76px] place-items-center rounded mix-blend-hard-light sm:grid ${FOCUS}`}
      >
        <span className={`${BRACKET} top-0 left-0 rounded-tl border-t-4 border-l-4`} />
        <span className={`${BRACKET} top-0 right-0 rounded-tr border-t-4 border-r-4`} />
        <span className={`${BRACKET} bottom-0 left-0 rounded-bl border-b-4 border-l-4`} />
        <span className={`${BRACKET} right-0 bottom-0 rounded-br border-r-4 border-b-4`} />
        <span aria-hidden className="font-inter text-4xl font-medium text-cyan-light motion-safe:animate-bob">
          ↓
        </span>
      </Link>

      {/* Badge overflows the top of the hero, over the Action Banner */}
      <div className="absolute top-0 left-[87.46%] w-[clamp(120px,16.32vw,282px)] -translate-y-[34%]">
        <Badge variant="hero" />
      </div>
    </section>
  );
}
