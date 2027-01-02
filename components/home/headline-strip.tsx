import Link from "next/link";
import { headlines } from "@/content/headlines";

export function HeadlineStrip({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 lg:grid-cols-4 print:grid-cols-4 ${className}`}>
      {headlines.map((e, i) => (
        <li key={e.label} className={`${i % 2 ? "border-l border-titanium/60 pl-4 sm:pl-6" : ""} ${i > 1 ? "max-lg:border-t max-lg:border-titanium/60" : ""} ${i === 2 ? "lg:border-l lg:border-titanium/60 lg:pl-6 print:border-t-0 print:border-l print:border-titanium/60 print:pl-4" : ""}`}>
          <Link href={e.href} className="group flex h-full flex-col gap-x-4 gap-y-1 py-4 pr-3 sm:py-5 sm:flex-row sm:items-center print:py-2">
            <span className="font-display text-[2.6rem] leading-none font-semibold whitespace-nowrap tracking-tight tabular-nums xl:text-5xl print:text-2xl">{e.value}</span>
            <span className="text-sm leading-snug"><span className="block font-medium decoration-signal decoration-2 underline-offset-4 group-hover:underline">{e.label}</span><span className="text-muted">{e.context}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
