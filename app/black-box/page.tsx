import type { Metadata } from "next";
import { Incidents } from "@/components/black-box/incidents";

export const metadata: Metadata = { title: "Black Box", description: "Five engineering incidents: the symptom, the evidence, what was changed and what remains uncertain." };

export default function BlackBox() {
  return (
    <div className="on-dark border-b border-titanium/40">
      <div className="shell py-12 lg:py-16">
        <h1 className="text-5xl sm:text-7xl">Black Box</h1>
        <p className="mt-5 mb-8 max-w-[60ch] text-lg text-muted-dark">A flight recorder for engineering problems. Each record keeps the evidence apart from the interpretation, and says what was never settled.</p>
        <Incidents />
      </div>
    </div>
  );
}
