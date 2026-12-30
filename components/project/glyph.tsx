/** Simple line schematics for projects whose photos are not yet approved for publication. */
const drawings: Record<string, React.ReactNode> = {
  innowave: (
    <>
      <path d="M40 30h120v60H40zM52 42h96v36H52z" />
    </>
  ),
  "mazda-counter": (
    <>
      <path d="M30 96h140M50 96V82h100v14M42 82h116" />
      <path d="M58 82l8-14h16l8 14M94 82V64h20v18M118 82l7-16 14 4 3 12" className="stroke-signal" />
      <path d="M86 10h28v14H86zM90 24L58 60M110 24l32 36" strokeDasharray="5 5" />
    </>
  ),
  dallegs: (
    <>
      <path d="M10 14h180" /><circle cx="26" cy="20" r="8" /><circle cx="174" cy="20" r="8" />
      <path d="M30 27l48 42M170 27l-60 42" className="stroke-signal" />
      <path d="M74 69h40v26H74z" /><path d="M10 14v98M190 14v98" strokeDasharray="5 5" />
    </>
  ),
  inverter: (
    <>
      <path d="M10 60h180" strokeDasharray="5 5" />
      <path d="M10 60V30h8v30h8V30h16v30h5V30h22v30h5V30h16v30h8V30h8v30h4v30h8V60h8v30h16V60h5v30h22V60h5v30h12" />
      <path d="M10 60C40 0 70 0 100 60s60 60 90 0" className="stroke-signal" />
    </>
  ),
};

export function Glyph({ slug }: { slug: string }) {
  return <svg viewBox="0 0 200 120" aria-hidden className="block w-full fill-none stroke-current" strokeWidth={2.5}>{drawings[slug]}</svg>;
}
