import Link from "next/link";
import { incidentById } from "@/content/incidents";

/** One recorded measurement and the incident it belongs to. Sits on a dark surface. */
export function RecordTile({ id, evidence = 0 }: { id: string; evidence?: number }) {
  const i = incidentById(id);
  return (
    <Link href={`/black-box#${id}`} className="group flex h-full flex-col bg-[#1b2024] p-5 text-ceramic max-[359px]:p-4 outline-offset-[-3px]! transition-colors hover:bg-[#262d32]">
      <span className="font-mono text-3xl tracking-tight text-mint">{i.evidence[evidence].value}</span>
      <span className="mt-1 text-sm text-muted-dark">{i.evidence[evidence].label}</span>
      <span className="font-display mt-5 text-lg leading-tight decoration-signal decoration-2 underline-offset-4 group-hover:underline">{i.title}</span>
    </Link>
  );
}
