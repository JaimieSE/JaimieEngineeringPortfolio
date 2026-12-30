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
  return (
    <div className="divide-y divide-titanium/50 border-y border-titanium/50">
      {order.filter((o) => items.some((i) => i.owner === o)).map((owner) => (
        <div key={owner} className="grid gap-2 py-5 md:grid-cols-[14rem_1fr] md:gap-8">
          <OwnershipTag owner={owner} />
          <ul className="max-w-[68ch] space-y-2">
            {items.filter((i) => i.owner === owner).map((i) => <li key={i.text}>{i.text}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}
