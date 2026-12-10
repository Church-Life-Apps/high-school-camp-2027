// Stand-in for the HSC logo vector (assets.md: node 403:10937 etc. was not exported).
// Sized by font-size, so set a text-* class to scale it.
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span aria-label="HSC" role="img" className={`inline-block font-display leading-none tracking-[-0.04em] italic ${className}`}>
      HSC
    </span>
  );
}
