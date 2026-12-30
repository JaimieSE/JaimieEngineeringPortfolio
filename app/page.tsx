import Link from "next/link";
import { HeroMap } from "@/components/home/hero-map";
import { Glyph } from "@/components/project/glyph";
import { Resume } from "@/components/ui/resume";
import { incidentById } from "@/content/incidents";
import { profile } from "@/content/profile";
import { projectBySlug } from "@/content/projects";
import { disciplineLabel } from "@/lib/labels";

const evidence = [
  { value: "95%", text: "fewer false wall cells after filtering LiDAR speckle", href: "/black-box#bb-002" },
  { value: "6×", text: "faster map grid updates after vectorising", href: "/black-box#bb-002" },
  { value: "15 s", text: "for the DalLegs team robot to cross a 1 × 1 m test wall, operator controlled", href: "/projects/dallegs" },
  { value: "10+", text: "root cause analyses written during my internship", href: "/projects/innowave" },
];

const featured = [
  { slug: "innowave", span: "lg:col-span-7" },
  { slug: "mazda-counter", span: "lg:col-span-5" },
  { slug: "dallegs", span: "lg:col-span-5" },
  { slug: "inverter", span: "lg:col-span-7" },
];

export default function Home() {
  const lite3 = projectBySlug("lite3");
  return (
    <>
      <section className="shell grid gap-8 pt-6 pb-16 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:pt-10">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <h1 className="text-[clamp(2.75rem,6.2vw,5.75rem)]">{profile.tagline}</h1>
            <p className="mt-6 max-w-[48ch] text-lg">
              I&apos;m {profile.name}, a final-year engineering student at SUTD specialising in robotics. I join hardware and software into machines that move, and find out why when they don&apos;t. Graduating {profile.graduating}.
            </p>
          </div>
          <div>
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-primary" href="/projects">Explore work</Link>
              <Link className="btn" href="/recruiter">Recruiter view</Link>
              {profile.resume && <Resume />}
            </div>
          </div>
        </div>
        <HeroMap />
      </section>

      <section aria-label="Recorded results" className="shell pb-20">
        <ul className="grid border-t-2 border-carbon sm:grid-cols-2 lg:grid-cols-4">
          {evidence.map((e) => (
            <li key={e.value} className="border-b border-titanium/50">
              <Link href={e.href} className="block h-full py-5 pr-6 decoration-signal decoration-2 underline-offset-4 hover:underline">
                <span className="font-display block text-4xl">{e.value}</span>
                <span className="mt-1 block max-w-[28ch]">{e.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-dark">
        <div className="shell grid gap-10 py-20 lg:grid-cols-[1.3fr_1fr] lg:py-28">
          <div>
            <h2 className="text-[clamp(2.5rem,6vw,5.5rem)]">{lite3.headline}</h2>
            <p className="mt-6 max-w-[56ch] text-lg text-muted-dark">{lite3.summary}</p>
            <Link className="btn btn-primary mt-8" href="/projects/lite3">Read the Lite3 case study</Link>
          </div>
          <dl className="self-end divide-y divide-titanium/40 border-y border-titanium/40">
            {[
              ["Team result", "55/100 ground score, one mission completed"],
              ["Autonomy", "Fully autonomous locomotion, no teleoperation"],
              ["My role", lite3.role],
              ["Team", lite3.team],
            ].map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-4"><dt className="text-muted-dark">{term}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell py-20 lg:py-28">
        <h2 className="text-4xl sm:text-5xl">More engineering work</h2>
        <ul className="mt-10 grid gap-x-10 gap-y-14 lg:grid-cols-12">
          {featured.map(({ slug, span }) => {
            const p = projectBySlug(slug);
            return (
              <li key={slug} className={`${span} border-t-2 border-carbon pt-5`}>
                <div className="max-w-md"><Glyph slug={slug} /></div>
                <h3 className="mt-6 text-3xl"><Link className="decoration-signal decoration-2 underline-offset-4 hover:underline" href={`/projects/${slug}`}>{p.headline}</Link></h3>
                <p className="mt-3 max-w-[52ch]">{p.summary}</p>
                <p className="mt-2 text-sm text-muted">{p.status}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 text-sm text-muted">Drawings are illustrative line schematics, not project CAD.</p>
      </section>

      <section className="on-dark">
        <div className="shell grid gap-10 py-20 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-4xl sm:text-5xl">The Black Box</h2>
            <p className="mt-5 max-w-[46ch] text-muted-dark">Things that broke, the evidence they left behind and what I changed.</p>
            <Link className="btn mt-8" href="/black-box">Open all six incidents</Link>
          </div>
          <ul className="divide-y divide-titanium/40 border-y border-titanium/40">
            {["bb-001", "bb-002", "bb-003", "bb-005"].map(incidentById).map((i) => (
              <li key={i.id}>
                <Link href={`/black-box#${i.id}`} className="block py-5 decoration-signal decoration-2 underline-offset-4 hover:underline">
                  <span className="font-display block text-2xl">{i.title}</span>
                  <span className="mt-1 block text-muted-dark">{i.symptom}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell grid gap-14 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl">Browse by the role you are hiring for</h2>
          <ul className="mt-6 divide-y divide-titanium/50 border-y border-titanium/50">
            {Object.entries(disciplineLabel).map(([id, label]) => (
              <li key={id}><Link className="flex min-h-14 items-center text-lg decoration-signal decoration-2 underline-offset-4 hover:underline" href={`/projects?focus=${id}`}>{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-4xl">Graduating {profile.graduating}</h2>
          <p className="mt-6 max-w-[50ch] text-lg">{profile.seeking}</p>
          <p className="mt-3 max-w-[50ch]">{profile.degree}, {profile.school}. {profile.focus}.</p>
          <div className="my-6 flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/contact">Contact</Link>
            <Link className="btn" href="/workbench">Visit the Workbench</Link>
          </div>
          <Resume />
        </div>
      </section>
    </>
  );
}
