import type { ReactNode } from "react";
import type { Incident } from "@/lib/types";

const SPECKLE = 1375, BLOBS = 1427, PER_ROW = 61;
const squares = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => `M${((from + k) % PER_ROW) * 5} ${Math.floor((from + k) / PER_ROW) * 5}h4v4h-4z`).join("");

const Figure = ({ note, children }: { note: string; children: ReactNode }) => (
  <figure className="flex flex-col justify-center bg-[#101316] p-5 max-xl:border-t max-xl:border-[#2f363b] sm:p-7 xl:border-l xl:border-[#2f363b]">
    {children}
    <figcaption className="mt-3 text-sm leading-snug text-muted-dark">{note}</figcaption>
  </figure>
);

const svg = "w-full max-w-[34rem] overflow-visible fill-[#cdd2d3] text-[13px]";

/** One drawing per incident. Lengths come from the recorded values; anything without a recorded value is named in the note. */
const visuals: Record<string, () => ReactNode> = {
  "bb-001": () => (
    // 20 units = 1 m
    <Figure note="Lengths are drawn to scale. The direction of the jump and the arena outline are added for comparison; they were not recorded.">
      <svg viewBox="0 0 320 112" className={svg} role="img" aria-label="A 14.8 metre line starting inside a 5 metre arena outline and ending far outside it. The robot stays at the start.">
        <rect x="1" y="26" width="100" height="60" className="fill-none stroke-titanium" strokeDasharray="4 4" />
        <text x="1" y="16">Arena, 5 m long</text>
        <path d="M14 56H310" className="stroke-signal" strokeWidth="3" /><path d="M302 49l8 7-8 7" className="fill-none stroke-signal" strokeWidth="3" />
        <rect x="6" y="48" width="16" height="16" className="fill-mint" />
        <text x="1" y="104">Robot: 0 m moved</text>
        <text x="310" y="42" textAnchor="end">Odometry: 14.8 m</text>
      </svg>
    </Figure>
  ),
  "bb-002": () => (
    <Figure note="One square per map blob, sorted for counting. This is not a picture of the map.">
      <svg viewBox="0 0 304 119" className="w-full max-w-[34rem]" role="img" aria-label="1,427 squares, of which 1,375 are marked as speckle and 52 as the rest.">
        <path d={squares(0, SPECKLE)} className="fill-signal" /><path d={squares(SPECKLE, BLOBS)} className="fill-mint" />
      </svg>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm"><span><span aria-hidden className="mr-2 inline-block size-3 bg-signal" />1,375 speckle</span><span><span aria-hidden className="mr-2 inline-block size-3 bg-mint" />52 other blobs</span></p>
    </Figure>
  ),
  "bb-005": () => (
    <Figure note="Conceptual drawing. No times were recorded, and the startup-only check is not a proven cause of the freeze.">
      <svg viewBox="0 0 320 132" className={svg} role="img" aria-label="The check runs once at startup. Later the map freezes, with no check running at that point.">
        <text x="1" y="14">As it ran</text>
        <path d="M1 36H200" className="stroke-mint" strokeWidth="3" /><path d="M200 36H319" className="stroke-signal" strokeWidth="3" strokeDasharray="6 5" />
        <path d="M5 26v20" className="stroke-ceramic" strokeWidth="5" />
        <text x="1" y="62">Check</text><text x="319" y="62" textAnchor="end">Map frozen, no check</text>
        <text x="1" y="94">As it should run</text>
        <path d="M1 114H319" className="stroke-titanium" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, k) => <path key={k} d={`M${5 + k * 28} 104v20`} className="stroke-ceramic" strokeWidth="5" />)}
      </svg>
    </Figure>
  ),
  "bb-006": () => (
    // 300 units = 1 s
    <Figure note="The gap and the stop are drawn to scale. The spacing of the sensor messages is illustrative.">
      <svg viewBox="0 0 320 124" className={svg} role="img" aria-label="Sensor messages stop for 0.65 seconds. The safety stop triggers 0.5 seconds into the gap.">
        {[2, 20, 38, 56, 251, 269, 287, 305].map((x) => <path key={x} d={`M${x} 34v34`} className="stroke-mint" strokeWidth="5" />)}
        <rect x="56" y="34" width="195" height="34" className="fill-signal/25" />
        <path d="M206 24v54" className="stroke-signal" strokeWidth="4" />
        <text x="206" y="16" textAnchor="middle">Hard stop at 0.5 s</text>
        <path d="M56 88v8H251v-8" className="fill-none stroke-titanium" strokeWidth="1.5" />
        <text x="153" y="115" textAnchor="middle">No data for 0.65 s</text>
      </svg>
    </Figure>
  ),
};

export function IncidentVisual({ incident: { id, attachment } }: { incident: Incident }) {
  if (attachment)
    return (
      <Figure note={attachment.caption}>
        <img src={attachment.src} alt={attachment.alt} loading="lazy" width={740} height={366} className="h-auto w-full" />
      </Figure>
    );
  return visuals[id]?.() ?? null;
}
