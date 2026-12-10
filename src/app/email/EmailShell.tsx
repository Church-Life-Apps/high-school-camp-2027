import MainNav from "../components/MainNav";

/** Simple page frame for the confirm and unsubscribe pages. */
export default function EmailShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
    <MainNav type="full" />
    <section className="bg-info-gradient px-page pt-[clamp(4rem,7vw,6rem)] pb-[clamp(5rem,8vw,8rem)] text-white">
      <div className="mx-auto flex max-w-[640px] flex-col gap-8">
        <p className="font-mono text-xs font-medium tracking-[0.16em]">HSC/27 EMAIL UPDATES</p>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05]">{title}</h1>
        {children}
      </div>
    </section>
    </>
  );
}
