import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  Code2,
  Compass,
  FlaskConical,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { TrophyPodiumBanner } from "@/components/trophy-podium-banner";
import { CIT_INSTITUTION_INFO } from "@/lib/cit-data";
import { getPublicPlatformData } from "@/lib/server-data";
import { getCurrentUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

function getNowMs() {
  return Date.now();
}

export default async function HomePage() {
  const [{ config, opportunities }, user] = await Promise.all([
    getPublicPlatformData(),
    getCurrentUserFromRequest(),
  ]);
  const nowMs = getNowMs();

  const upcoming = [...opportunities]
    .filter((o) => new Date(o.registrationDeadlineAt).getTime() > nowMs)
    .sort(
      (a, b) =>
        new Date(a.registrationDeadlineAt).getTime() -
        new Date(b.registrationDeadlineAt).getTime()
    )
    .slice(0, 6);

  const categories = [
    {
      name: "Coding Contest",
      desc: "Algorithmic & competitive programming rounds",
      icon: Code2,
    },
    {
      name: "Hackathon",
      desc: "Rapid team prototyping & CIT-hosted sprints",
      icon: Trophy,
    },
    {
      name: "Research Challenge",
      desc: "Paper tracks, TinyML & domain symposiums",
      icon: FlaskConical,
    },
    {
      name: "Internship",
      desc: "Verified engineering & research fellowships",
      icon: GraduationCap,
    },
  ];

  return (
    <main>
      {/* HERO: DISCOVERY-FIRST PLATFORM */}
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#1246b5]/25 bg-[#e8f0fe] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                  <Building2 className="h-3.5 w-3.5" />
                  {CIT_INSTITUTION_INFO.name}
                </span>
                <StatusBadge variant="neutral">
                  Unified Discovery & Alerts
                </StatusBadge>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#091e3a] sm:text-5xl lg:leading-[1.06]">
                Every contest, hackathon, research challenge & internship{" "}
                <span className="text-[#1246b5]">matched to your profile.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#3e526b]">
                Stop missing deadlines scattered across platforms. Megathon
                centralizes verified opportunities for CIT students, explains
                why each opportunity matches your skills and academic year,
                delivers timely reminders, and lets faculty recommend & guide
                your participation.
              </p>

              {/* Prominent Discovery Search Bar */}
              <form
                action="/opportunities"
                method="GET"
                className="flex flex-col gap-2 rounded-2xl border border-[#b6c6de] bg-[#f8fafd] p-2 shadow-xs sm:flex-row"
              >
                <label className="relative flex-1">
                  <span className="sr-only">Search opportunities</span>
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
                  <input
                    name="q"
                    type="search"
                    placeholder="Search Python, AI, hackathons, internships, Coding Contests..."
                    className="w-full rounded-xl bg-white py-3 pr-4 pl-10 text-sm text-[#091e3a] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1246b5] px-6 py-3 text-sm font-bold text-white hover:bg-[#0e3894]"
                >
                  Explore Opportunities
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Student & Faculty Entry Points */}
              <div className="flex flex-wrap items-center gap-3">
                {user ? (
                  <Link
                    href={
                      user.role === "faculty"
                        ? "/faculty"
                        : user.role === "admin"
                          ? "/admin"
                          : "/dashboard"
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#091e3a] px-5 py-3 text-sm font-bold text-white hover:bg-[#13315c]"
                  >
                    Open My Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#091e3a] px-5 py-3 text-sm font-bold text-white hover:bg-[#13315c]"
                    >
                      Student Onboarding
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#b6c6de] bg-white px-5 py-3 text-sm font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                    >
                      Faculty & Admin Sign In
                    </Link>
                  </>
                )}
                <Link
                  href="/hosted"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-bold text-[#1246b5] hover:underline"
                >
                  CIT-Hosted Events →
                </Link>
              </div>
            </div>

            {/* Real CIT Campus Visual Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-[#091e3a] shadow-lg">
                <img
                  src="/images/cit-auditorium-real-2.jpg"
                  alt="Shri. Parthasarathy Auditorium at Chennai Institute of Technology, Kundrathur"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="space-y-3 p-5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <MapPin className="h-3.5 w-3.5" />
                      CIT Kundrathur · Chennai 600069
                    </span>
                    <span className="text-[11px] text-sky-200">
                      citchennai.edu.in
                    </span>
                  </div>
                  <p className="text-sm text-sky-100/90">
                    Home to CIT-hosted innovation sprints at{" "}
                    <strong>Shri. Parthasarathy Auditorium</strong> and
                    department-guided student participation across external
                    challenges.
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {CIT_INSTITUTION_INFO.accreditations.slice(0, 4).map((a) => (
                      <span
                        key={a}
                        className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-sky-100"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OPPORTUNITY CATEGORIES */}
      <section className="border-b border-[#d7e1ef] bg-[#f6f8fc] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/opportunities?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs transition-all hover:border-[#1246b5]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f0fe] text-[#1246b5] group-hover:bg-[#1246b5] group-hover:text-white">
                  <cat.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-3 font-display text-lg font-bold text-[#091e3a]">
                  {cat.name}s
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#3e526b]">
                  {cat.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACHING DEADLINES & FEATURED OPPORTUNITIES */}
      <section className="border-b border-[#d7e1ef] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                APPROACHING DEADLINES
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a]">
                Featured & Upcoming Opportunities
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/calendar"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#091e3a] hover:underline"
              >
                <CalendarClock className="h-4 w-4 text-[#1246b5]" />
                Deadline Calendar
              </Link>
              <Link
                href="/opportunities"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1246b5] hover:underline"
              >
                View all opportunities
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((opp, idx) => {
              const daysLeft = Math.max(
                0,
                Math.ceil(
                  (new Date(opp.registrationDeadlineAt).getTime() - nowMs) /
                  86400_000
                )
              );
              const pastelCard = [
                "bg-[#f0f7ff] border-[#cfe2ff] hover:border-[#93c5fd]",
                "bg-[#effcf5] border-[#c6f1da] hover:border-[#6ee7b7]",
                "bg-[#f5f3ff] border-[#ddd6fe] hover:border-[#c4b5fd]",
                "bg-[#fffbeb] border-[#fde68a] hover:border-[#fcd34d]",
                "bg-[#fff1f2] border-[#fecdd3] hover:border-[#fda4af]",
                "bg-[#ecfeff] border-[#cffafe] hover:border-[#67e8f9]",
              ][idx % 6];
              return (
                <article
                  key={opp.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${pastelCard}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-[11px] font-bold text-[#1246b5]">
                        {opp.category}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {opp.isCitHosted && (
                          <StatusBadge variant="confirmed">
                            CIT Hosted
                          </StatusBadge>
                        )}
                        {opp.isDemo && (
                          <StatusBadge variant="demo">Demo Data</StatusBadge>
                        )}
                        {daysLeft <= 4 && (
                          <StatusBadge variant="proposed">
                            Closing Soon
                          </StatusBadge>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold text-[#091e3a]">
                      <Link
                        href={`/opportunities/${opp.id}`}
                        className="hover:text-[#1246b5]"
                      >
                        {opp.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#5c708a]">
                      {opp.organizer} · {opp.mode} · {opp.location}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#3e526b]">
                      {opp.eligibilitySummary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#d7e1ef] pt-3 text-xs">
                    <span className="font-mono-tech font-semibold text-[#091e3a]">
                      Due{" "}
                      {new Date(opp.registrationDeadlineAt).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short" }
                      )}
                    </span>
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="inline-flex items-center gap-1 font-bold text-[#1246b5] hover:underline"
                    >
                      Guidance & Apply
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROLE VALUE PROPOSITION */}
      <section className="bg-[#f6f8fc] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                role: "For CIT Students",
                title: "Transparent Rule-Based Matching",
                points: [
                  "See why opportunities match your skills & academic year",
                  "Separate confirmed eligibility from verify-on-source listings",
                  "Track Saved → Preparing → Applied → Completed statuses",
                ],
                cta: { label: "Complete Student Profile", href: "/profile" },
              },
              {
                icon: GraduationCap,
                role: "For Faculty Mentors",
                title: "Department Recommendations & Reports",
                points: [
                  "Recommend contests & research tracks to classes or students",
                  "Attach custom faculty guidance & application notes",
                  "Verify participation outcomes & export department reports",
                ],
                cta: { label: "Open Faculty Portal", href: "/faculty" },
              },
              {
                icon: Bell,
                role: "Smart Alerts & CIT Events",
                title: "Never Miss a Deadline",
                points: [
                  "Configurable deadline reminders with duplicate prevention",
                  "Obsolete alerts auto-cancelled if deadlines close",
                  "Full CIT-hosted hackathon teams, submissions & judging",
                ],
                cta: { label: "Explore CIT-Hosted Events", href: "/hosted" },
              },
            ].map((card) => (
              <div
                key={card.role}
                className="flex flex-col justify-between rounded-2xl border border-[#d7e1ef] bg-white p-6"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f0fe] text-[#1246b5]">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <div className="mt-3 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                    {card.role}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#091e3a]">
                    {card.title}
                  </h3>
                  <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#3e526b]">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1246b5]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 border-t border-[#d7e1ef] pt-4">
                  <Link
                    href={card.cta.href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1246b5] hover:underline"
                  >
                    {card.cta.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TROPHY PODIUM BANNER */}
      <TrophyPodiumBanner
        prizes={config.prizes}
        prizesConfirmed={config.prizesConfirmed}
        showCta
      />

      {/* BOTTOM CTA */}
      <section className="bg-[#091e3a] py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-4 w-4" />
              Chennai Institute of Technology
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
              Ready to centralize your competition & internship pipeline?
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/opportunities"
              className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-[#091e3a] hover:bg-amber-300"
            >
              Browse Catalog
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Create Student Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
