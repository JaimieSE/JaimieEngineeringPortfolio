import Link from "next/link";
import { RecordTile } from "@/components/black-box/record-tile";
import { AnnotatedRobot } from "@/components/home/annotated-robot";
import { HeadlineStrip } from "@/components/home/headline-strip";
import { HeroMap } from "@/components/home/hero-map";
import { WorkCards } from "@/components/home/work-cards";
import { Resume } from "@/components/ui/resume";
import { profile } from "@/content/profile";
import { disciplineLabel } from "@/lib/labels";

const records = [
  { id: "bb-001", evidence: 0 },
  { id: "bb-003", evidence: 1 },
  { id: "bb-006", evidence: 0 },
  { id: "bb-005", evidence: 0 },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-titanium/60">
        <div className="shell relative xl:h-[min(41rem,calc(100svh-11.5rem))] xl:min-h-[34rem]">
          <div className="relative z-10 flex h-full flex-col justify-center pt-7 sm:pt-10 xl:w-[46%] xl:pt-0">
            <h1 className="text-[clamp(2.6rem,4.9vw,4.6rem)] leading-[1.02] font-semibold">{profile.tagline}</h1>
            <p className="mt-4 max-w-[46ch] leading-relaxed sm:mt-6 sm:text-lg">
              I&apos;m {profile.name}, a final-year engineering student at SUTD specialising in robotics.<span className="max-sm:hidden"> I join hardware and software into machines that move, and find out why when they don&apos;t.</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-3 sm:mt-8">
              <Link className="cut inline-flex min-h-13 items-center bg-signal px-5 sm:px-7 font-medium transition-colors hover:bg-carbon hover:text-ceramic" href="/projects">Explore my work</Link>
              <Link className="inline-flex min-h-13 items-center border-[1.5px] border-carbon px-5 font-medium transition-colors hover:bg-carbon hover:text-ceramic sm:px-7" href="/recruiter">Recruiter view</Link>
              {profile.resume && <Resume />}
            </div>
            <p className="mt-4 text-sm text-muted sm:mt-6">Graduating {profile.graduating}. Open to roles in Singapore, abroad or remote.</p>
          </div>
          <div className="mx-auto w-full max-w-72 pb-4 sm:max-w-3xl sm:mt-4 sm:pb-6 xl:absolute xl:max-w-none xl:top-1/2 xl:right-0 xl:mt-0 xl:w-[min(63%,54rem)] xl:-translate-y-1/2 xl:pb-0">
            <AnnotatedRobot mode="link" />
          </div>
        </div>
      </section>

      <section aria-label="Recorded results" className="border-b border-titanium/60">
        <HeadlineStrip className="shell" />
      </section>

      <section aria-labelledby="selected-work" className="shell py-10 sm:py-14 lg:py-20">
        <h2 id="selected-work" className="text-4xl font-semibold sm:text-5xl">Selected work</h2>
        <WorkCards />
        <p className="mt-6"><Link className="link font-medium" href="/projects">See all ten projects</Link></p>
      </section>

      <section className="on-dark">
        <div className="shell grid gap-8 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:py-20">
          <div className="flex flex-col justify-between gap-6 sm:gap-8">
            <div>
              <h2 className="text-4xl font-semibold sm:text-5xl">The Black Box</h2>
              <p className="mt-4 max-w-[46ch] text-lg text-muted-dark">Things that broke, the evidence they left behind and what I changed.</p>
            </div>
            <ul className="grid gap-px border border-[#323a40] bg-[#323a40] grid-cols-2">
              {records.map((r) => <li key={r.id}><RecordTile {...r} /></li>)}
            </ul>
            <p><Link className="link font-medium" href="/black-box">Open all five records</Link></p>
          </div>
          {/* On phones the same maps are already in the Lite3 card. */}
          <div className="grid max-sm:hidden"><HeroMap /></div>
        </div>
      </section>

      <section className="shell grid gap-10 py-10 sm:gap-12 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:py-20">
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Browse by role</h2>
          <ul className="mt-5 grid grid-cols-2 gap-px border border-titanium/60 bg-titanium/60 sm:mt-6">
            {Object.entries(disciplineLabel).map(([id, label]) => (
              <li key={id}><Link className="font-display flex h-full min-h-20 items-end bg-ceramic p-4 text-lg leading-tight outline-offset-[-3px]! transition-colors hover:bg-carbon hover:text-ceramic sm:min-h-24 sm:p-5 sm:text-xl" href={`/projects?focus=${id}`}>{label}</Link></li>
            ))}
          </ul>
          <p className="mt-6">Or walk the <Link className="link font-medium" href="/workbench">Workbench</Link>, where projects are grouped by station.</p>
        </div>
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">Graduating {profile.graduating}</h2>
          <p className="mt-5 max-w-[50ch] text-lg">{profile.seeking}</p>
          <p className="mt-3 max-w-[50ch] text-muted">{profile.degree}, {profile.school}. {profile.focus}.</p>
          <div className="my-7 flex flex-wrap gap-3">
            <Link className="cut inline-flex min-h-13 items-center bg-signal px-7 font-medium transition-colors hover:bg-carbon hover:text-ceramic" href="/contact">Contact</Link>
            <Link className="inline-flex min-h-13 items-center border-[1.5px] border-carbon px-7 font-medium transition-colors hover:bg-carbon hover:text-ceramic" href="/skills">Skills and evidence</Link>
          </div>
          <Resume />
        </div>
      </section>
    </>
  );
}
