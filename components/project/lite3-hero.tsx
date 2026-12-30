import { AnnotatedRobot } from "@/components/home/annotated-robot";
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
      <div className="shell relative overflow-hidden xl:h-[37rem]">
        <div className="relative z-10 flex h-full flex-col justify-center pt-9 xl:w-[43%] xl:pt-0">
          <p className="ml-1 flex items-center gap-2.5 font-medium"><span aria-hidden className="h-4 w-1.5 -skew-x-[22deg] bg-signal" />{p.title}</p>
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
        <div className="mx-auto mt-4 max-w-3xl pb-6 xl:max-w-none xl:absolute xl:top-1/2 xl:right-0 xl:mt-0 xl:w-[min(58%,46rem)] xl:-translate-y-1/2 xl:pb-0">
          <AnnotatedRobot mode="select" />
        </div>
      </div>
      <nav aria-label="On this page" className="border-t border-titanium/60">
        <ul className="shell flex gap-7 overflow-x-auto text-[0.95rem]">
          {sections.map(([href, label]) => <li key={href}><a href={href} className="flex min-h-12 items-center whitespace-nowrap decoration-signal decoration-2 underline-offset-8 hover:underline">{label}</a></li>)}
        </ul>
      </nav>
    </header>
  );
}
