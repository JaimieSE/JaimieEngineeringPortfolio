import Link from "next/link";
import type { ReactNode } from "react";
import { ProjectMedia } from "@/components/media/project-media";
import { ArenaMap } from "@/components/simulations/arena-map";
import { OwnershipTag } from "@/components/ui/ownership";
import { incidentById } from "@/content/incidents";
import { mediaFor } from "@/content/media";
import { projectBySlug } from "@/content/projects";
import { skills } from "@/content/skills";
import { arena, removeSmallBlobs, route, withSpeckle } from "@/lib/sim/occupancy";
import type { Project, Stage } from "@/lib/types";

const load = (slug: string) => {
  const project = projectBySlug(slug);
  return { ...project, preview: project.preview! };
};
type Shown = ReturnType<typeof load>;

const dark = "on-dark cut [--quiet:var(--color-muted-dark)]";
const light = "border border-titanium/60 bg-[#fbfaf6] [--quiet:var(--color-muted)]";
const quiet = "text-(--quiet)";

/** The title link covers the whole card. */
const Card = ({ tone, className, children }: { tone: string; className: string; children: ReactNode }) => (
  <li className={`group relative flex flex-col p-5 sm:p-6 xl:p-8 ${tone} ${className}`}>{children}</li>
);

const Title = ({ p, large = false }: { p: Project; large?: boolean }) => (
  <h3 className={`font-semibold ${large ? "text-[1.75rem] sm:text-4xl xl:text-[2.75rem]" : "text-[1.4rem] xl:text-[1.75rem]"}`}>
    <Link href={`/projects/${p.slug}`} className="decoration-signal decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-0 focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-signal">{p.title}</Link>
  </h3>
);

const Mine = ({ p, large = false }: { p: Shown; large?: boolean }) => (
  <div>
    <OwnershipTag owner="mine" />
    <p className={`mt-1 max-w-[46ch] font-medium ${large ? "text-lg leading-snug sm:text-xl" : "leading-snug"}`}>{p.preview.mine}</p>
  </div>
);

/** Two results sit side by side; a single one runs along the line. */
const Results = ({ p }: { p: Shown }) => {
  const pair = p.preview.results.length > 1;
  return (
    <ul className={pair ? "grid grid-cols-2 gap-5" : ""}>
      {p.preview.results.map((r) => (
        <li key={r.label} className={pair ? "" : "flex items-center gap-4"}>
          <p className={`font-display leading-none tracking-tight whitespace-nowrap tabular-nums ${r.owner === "pending" ? `text-[1.7rem] xl:text-[2.1rem] ${quiet}` : "text-[2.1rem] font-semibold xl:text-[2.6rem]"}`}>{r.value}</p>
          <div className={pair ? "mt-1.5" : ""}>
            <p className="mb-0.5 max-w-[30ch] text-[0.95rem] leading-snug">{r.label}</p>
            <OwnershipTag owner={r.owner} />
          </div>
        </li>
      ))}
    </ul>
  );
};

/** Names without their qualifiers, which the skills page gives in full. */
const Skills = ({ p }: { p: Shown }) => (
  <p className={`text-sm ${quiet}`}>Skills: {p.preview.skills.map((id) => skills.find((s) => s.id === id)!.name.replace(/ \(.*/, "")).join(", ")}</p>
);

const Foot = ({ p }: { p: Project }) => (
  <div className="mt-auto sm:pt-2">
    <p className="flex items-center justify-between gap-4 border-t border-titanium/50 pt-3 text-sm">
      <span>{p.status}</span>
      <span aria-hidden className="font-medium underline decoration-signal decoration-2 underline-offset-4 group-hover:decoration-4">Read the case study</span>
    </p>
  </div>
);

/** Name, problem and my part, with the picture beside them. `frame` sizes the picture on large screens; a wide one runs across the top, and my part is left to the card. */
function Head({ p, frame, wide = false, fit }: { p: Shown; frame: string; wide?: boolean; fit?: "contain" }) {
  const media = mediaFor(p.slug, "preview")!;
  return (
    <div className={`grid grid-cols-[1fr_6.5rem] gap-4 ${wide ? "lg:flex lg:flex-col" : `lg:grid-rows-[auto_1fr] lg:gap-x-6 ${frame}`}`}>
      <div>
        <Title p={p} />
        <p className="mt-2 max-w-[46ch] leading-snug xl:text-lg xl:leading-snug">{p.preview.challenge}</p>
      </div>
      <figure className={wide ? `lg:-order-1 lg:-mx-6 lg:-mt-6 xl:-mx-8 xl:-mt-8 ${frame}` : "lg:row-span-2"}>
        <div className="relative h-24 overflow-hidden lg:h-(--h)"><ProjectMedia media={media} fit={fit} /></div>
        <figcaption className={`mt-1.5 text-xs leading-snug lg:text-sm ${quiet} ${wide ? "lg:mt-2 lg:px-6 xl:px-8" : ""}`}>{media.caption}</figcaption>
      </figure>
      {!wide && <div className="max-lg:col-span-2"><Mine p={p} /></div>}
    </div>
  );
}

function Lite3() {
  const p = load("lite3");
  const walls = arena();
  const raw = withSpeckle(walls);
  const clean = removeSmallBlobs(raw, 8).grid;
  const counts = incidentById("bb-002").bars!.items;
  const maps = [
    { grid: raw, path: null, label: "Synthetic arena map before filtering: speckle blocks every route to the goal." },
    { grid: clean, path: route(clean), label: "Synthetic arena map after filtering: the speckle is gone and a route reaches the goal." },
  ];
  return (
    <Card tone={dark} className="gap-5 md:col-span-2 lg:col-span-12 lg:grid lg:grid-cols-[1fr_1.25fr] lg:grid-rows-[auto_1fr] lg:gap-x-12">
      <div>
        <Title p={p} large />
        <p className="mt-2 max-w-[40ch] text-lg leading-snug sm:mt-3 sm:text-xl sm:leading-snug">{p.preview.challenge}</p>
      </div>
      <figure className="flex flex-col justify-center lg:row-span-2">
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {maps.map((m, i) => (
            <div key={m.label}>
              <ArenaMap walls={walls} {...m} />
              <p className="mt-2 text-sm leading-snug">{counts[i].label}<span className="block font-mono text-xl text-mint sm:text-2xl">{counts[i].text}</span><span className={quiet}>false wall cells</span></p>
            </div>
          ))}
        </div>
        <figcaption className={`mt-3 text-sm ${quiet}`}>Synthetic map for illustration. The counts are from the Lite3 LiDAR map.</figcaption>
      </figure>
      <div className="flex flex-col gap-5">
        <Mine p={p} large />
        <Results p={p} />
        <Skills p={p} />
      </div>
      <div className="lg:col-span-2"><Foot p={p} /></div>
    </Card>
  );
}

const stageState = {
  done: { label: "Done", mark: "bg-carbon" },
  ongoing: { label: "Ongoing", mark: "bg-mint" },
  pending: { label: "Pending", mark: "border-2 border-signal" },
};

/** Shown where a project has no results to report yet. */
const Stages = ({ stages }: { stages: Stage[] }) => (
  <ul className="max-lg:divide-y max-lg:divide-titanium/40 lg:grid lg:grid-cols-3 lg:gap-5">
    {stages.map((s) => (
      <li key={s.name} className="flex items-baseline gap-2 py-2 leading-snug max-lg:last:pb-0 lg:border-t-2 lg:border-carbon lg:pt-3">
        <span aria-hidden className={`size-3 shrink-0 ${stageState[s.state].mark}`} />
        <div className="grow max-lg:flex max-lg:justify-between"><p className="font-medium">{s.name}</p><p className={`text-sm ${quiet}`}>{stageState[s.state].label}</p>{s.state !== "done" && <p className="mt-1 text-sm leading-snug max-lg:hidden">{s.note}</p>}</div>
      </li>
    ))}
  </ul>
);

export function WorkCards() {
  const [innowave, dallegs, mazda, inverter] = ["innowave", "dallegs", "mazda-counter", "inverter"].map(load);
  return (
    <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:mt-7 lg:grid-cols-12">
      <Lite3 />
      <Card tone={light} className="gap-5 lg:col-span-5 lg:gap-7">
        <div>
          <Title p={innowave} large />
          <p className="mt-3 max-w-[40ch] text-lg leading-snug sm:text-xl sm:leading-snug">{innowave.preview.challenge}</p>
        </div>
        <Mine p={innowave} large />
        <Results p={innowave} />
        <Skills p={innowave} />
        <Foot p={innowave} />
      </Card>
      <Card tone={`${light} bg-[#fff]!`} className="gap-4 lg:col-span-7">
        <Head p={dallegs} wide frame="[--h:17rem] xl:[--h:20rem]" fit="contain" />
        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:gap-5">
          <Mine p={dallegs} />
          <Results p={dallegs} />
        </div>
        <Skills p={dallegs} />
        <Foot p={dallegs} />
      </Card>
      <Card tone={light} className="gap-4 lg:col-span-7">
        <Head p={mazda} frame="[--h:9.5rem] lg:grid-cols-[1fr_16rem]" />
        <Stages stages={mazda.stages!} />
        <Foot p={mazda} />
      </Card>
      <Card tone={dark} className="gap-4 lg:col-span-5">
        <Head p={inverter} frame="[--h:7rem] lg:grid-cols-[1fr_9rem]" />
        <Results p={inverter} />
        <Skills p={inverter} />
        <Foot p={inverter} />
      </Card>
    </ul>
  );
}
