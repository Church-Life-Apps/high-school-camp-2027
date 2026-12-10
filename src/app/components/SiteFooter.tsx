import Link from "next/link";
import EmailReminderForm from "./EmailReminderForm";
import FitText from "./FitText";
import FooterBanner from "./FooterBanner";
import Logo from "./Logo";
import { FOCUS } from "./ui";
import { FOOTER_BOTTOM_LINKS, FOOTER_COLUMNS, type SiteLink } from "../site";

// Footer Nav Buttons (components.md)
function FooterLink({ link }: { link: SiteLink }) {
  return (
    <Link
      href={link.href}
      className={`block py-2 font-sans text-sm font-medium whitespace-nowrap text-white transition-colors hover:text-[#d4d4d4] ${FOCUS} focus-visible:-outline-offset-2`}
    >
      {link.label}
    </Link>
  );
}

// Footer Banner + Footer, identical on every page (layout.md → Footer)
export default function SiteFooter() {
  return (
    <footer>
      <FooterBanner />

      <div className="overflow-hidden bg-plum px-footer pt-[clamp(4rem,7.18vw,7.75rem)] pb-14">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-16">
          <div className="flex flex-col gap-14 lg:flex-row lg:justify-between lg:pr-9">
            <div className="flex w-full max-w-[464px] flex-col gap-9">
              <Logo className="text-[26px] text-violet" />
              <div className="flex flex-col gap-5">
                <p className="max-w-[272px] font-sans text-sm leading-normal text-white">
                  Send yourself a future reminder to sign up for the next High School Camp.
                </p>
                <EmailReminderForm />
              </div>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-10">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.heading} className="flex flex-col gap-9">
                  <h2 className="font-display text-sm text-white">{column.heading}</h2>
                  <ul className="flex flex-col gap-2">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <FooterLink link={link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-2">
            <FitText text="HIGH SCHOOL CAMP" width={1480} height={68} className="text-plum-light" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <ul className="flex flex-wrap gap-x-6">
                {FOOTER_BOTTOM_LINKS.map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
              <p className="flex gap-9 font-mono text-sm font-medium text-violet">
                <span>Site V1.0</span>
                <span>© HSC 2027</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
