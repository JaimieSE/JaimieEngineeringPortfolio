import type { CSSProperties } from "react";
import { ownershipLabel } from "@/lib/labels";
import type { Ownership, Statement } from "@/lib/types";

const mark: Record<Ownership, string> = {
  mine: "bg-signal",
  team: "bg-titanium",
  teammate: "border-2 border-titanium",
  external: "border-2 border-dashed border-titanium",
  pending: "border-2 border-signal",
  ongoing: "bg-mint",
};

export function OwnershipTag({ owner }: { owner: Ownership }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span aria-hidden className={`size-3 shrink-0 ${mark[owner]}`} />
      {ownershipLabel[owner]}
    </span>
  );
}

const order: Ownership[] = ["mine", "team", "teammate", "external", "ongoing", "pending"];

/** Statements grouped by who they belong to, so no claim appears without an owner. */
export function Statements({ items }: { items: Statement[] }) {
  const groups = order.filter((o) => items.some((i) => i.owner === o));
  const lead = groups[0] === "mine" && groups.length > 1;
  return (
    <div className={`grid gap-4 ${lead ? "lg:grid-cols-[1.6fr_1fr]" : groups.length > 1 ? "lg:grid-cols-2" : ""}`}>
      {groups.map((owner) => (
        <div key={owner} style={{ "--rest": groups.length - 1 } as CSSProperties} className={`border border-t-4 border-titanium/50 p-5 sm:p-6 ${owner === "mine" ? "border-t-signal bg-[#fbfaf6]" : ""} ${lead && owner === "mine" ? "lg:row-[span_var(--rest)]" : ""}`}>
          <OwnershipTag owner={owner} />
          <ul className={`mt-3 divide-y divide-titanium/40 ${owner === "mine" ? "text-lg leading-snug" : ""}`}>
            {items.filter((i) => i.owner === owner).map((i) => <li key={i.text} className="max-w-[68ch] py-3 last:pb-0">{i.text}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}
