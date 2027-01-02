import { MediaFigure } from "@/components/media/media-figure";
import { Slash } from "@/components/project/slash";
import { mediaFor } from "@/content/media";
import { projectBySlug } from "@/content/projects";

const figures = [
  { value: "8,372 to 372", label: "false wall cells" },
  { value: "6×", label: "faster grid updates" },
  { value: "55/100", label: "team ground score" },
];

const sections = [["#architecture", "System inspector"], ["#work", "Who did what"], ["#lidar", "LiDAR filter"], ["#odometry", "Odometry check"], ["#results", "Results"]];

export function Lite3Hero() {
  const p = projectBySlug("lite3");
  return (
    <header className="border-b border-titanium/60">
      <div className="shell grid gap-x-14 gap-y-8 py-9 lg:grid-cols-[1fr_1.05fr] lg:py-12">
        <div className="flex flex-col justify-center">
          <p className="ml-1 flex items-center gap-2.5 font-medium"><Slash />{p.title}</p>
          <h1 className="mt-3 text-[clamp(2.75rem,5vw,4.75rem)] font-semibold">{p.headline}</h1>
          <p className="mt-5 max-w-[48ch] text-lg leading-relaxed">{p.summary}</p>
          <p className="mt-3 max-w-[48ch] text-muted">{p.role}. {p.when}, team of 3.</p>
          <dl className="mt-7 grid grid-cols-[auto_auto_auto] border sm:w-fit border-titanium/70">
            {figures.map((f, i) => (
              <div key={f.label} className={`flex flex-col-reverse justify-end px-3 py-3 sm:px-5 ${i ? "border-l border-titanium/70" : ""}`}>
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="font-display text-lg leading-tight sm:text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="self-center"><MediaFigure media={mediaFor("lite3", "hero")!} /></div>
      </div>
      <nav aria-label="On this page" className="border-t border-titanium/60">
        <ul className="shell flex gap-7 overflow-x-auto text-[0.95rem]">
          {sections.map(([href, label]) => <li key={href}><a href={href} className="flex min-h-12 items-center whitespace-nowrap decoration-signal decoration-2 underline-offset-8 hover:underline">{label}</a></li>)}
        </ul>
      </nav>
    </header>
  );
}
