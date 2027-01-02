import { OwnershipTag } from "@/components/ui/ownership";
import type { Ownership } from "@/lib/types";

const Way = ({ name, how, owner }: { name: string; how: string; owner: Ownership }) => (
  <div className={`border border-t-4 p-4 sm:p-5 ${owner === "mine" ? "border-signal bg-[#fbfaf6]" : "border-titanium"}`}>
    <p className="font-display text-2xl font-medium">{name}</p>
    <p className="mt-1 mb-4 text-[0.95rem] leading-snug">{how}</p>
    <OwnershipTag owner={owner} />
  </div>
);

const Split = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden className={`h-7 w-full fill-none stroke-carbon ${flip ? "-scale-y-100" : ""}`}><path d="M50 0V10M25 20V10H75V20" strokeWidth={2} vectorEffect="non-scaling-stroke" /></svg>
);

/** How the small-parts counter is meant to work: a diagram of the idea, not of the hardware. */
export function CrossCheck() {
  return (
    <figure className="self-center">
      <p className="bg-carbon px-5 py-4 text-center font-medium text-ceramic">Small parts in 500-piece lots, loose or one per bag</p>
      <Split />
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <Way name="Weigh" how="A load cell turns total weight into a count." owner="mine" />
        <Way name="Look" how="A camera counts what it sees." owner="teammate" />
      </div>
      <Split flip />
      <p className="border-2 border-carbon px-5 py-4 text-center font-medium">Compare the two counts</p>
      <figcaption className="mt-2 text-sm text-muted">Diagram of the planned method, not of the hardware.</figcaption>
    </figure>
  );
}
