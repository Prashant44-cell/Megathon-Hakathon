import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Layers,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { PreviousHackathonsSection } from "@/components/previous-hackathons";
import { CIT_INSTITUTION_INFO } from "@/lib/cit-data";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const config = await getEventConfig();

  return (
    <main className="bg-[#f6f8fc]">
      {/* Page Header */}
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
              ABOUT MEGATHON & HOST INSTITUTION
            </span>
            <StatusBadge
              variant={config.datesConfirmed ? "confirmed" : "proposed"}
            >
              {config.datesConfirmed
                ? "Confirmed Format"
                : "Configurable / Proposed Details"}
            </StatusBadge>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Purpose, Eligibility & CIT Innovation Ecosystem
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#3e526b]">
            Megathon is designed as an end-to-end collegiate hackathon platform
            for Chennai Institute of Technology (CIT) students and visiting
            innovators to move beyond slideware and build working, tested
            prototypes.
          </p>
        </div>
      </section>

      {/* Purpose & Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-7">
              <h2 className="font-display text-2xl font-bold text-[#091e3a]">
                Why Megathon exists
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
                Traditional coursework focuses on isolated theory; hackathons
                compress architecture, teamwork, edge-case debugging, and user
                empathy into one high-focus sprint. Megathon gives CIT student
                builders a unified workflow—from discovering domain-specific
                problem statements to receiving structured feedback from
                assigned judges.
              </p>

              <h3 className="mt-6 font-display text-lg font-bold text-[#091e3a]">
                Key benefits for participants
              </h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  "Solve real campus, mobility, EdTech, and industrial challenges",
                  "Collaborate across CSE, AI&DS, ECE, Mechanical, and IT branches",
                  "Earn structured 100-point rubric evaluations & mentor notes",
                  "Publish showcaseable prototypes with repo & demo links",
                ].map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3 text-sm text-[#091e3a]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1246b5]" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Eligibility, Format & Team Size */}
            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#091e3a]">
                  Eligibility, Format & Team Limits
                </h2>
                <StatusBadge variant="proposed">Configurable Rules</StatusBadge>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                  <GraduationCap className="h-5 w-5 text-[#1246b5]" />
                  <div className="mt-2 text-xs font-bold uppercase text-[#5c708a]">
                    Eligibility (Proposed)
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#091e3a]">
                    UG / PG Engineering & Tech Students
                  </p>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    Valid college ID required; open to CIT & invited partner
                    campuses subject to organizer confirmation.
                  </p>
                </div>

                <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                  <Layers className="h-5 w-5 text-[#1246b5]" />
                  <div className="mt-2 text-xs font-bold uppercase text-[#5c708a]">
                    Participation Format
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#091e3a]">
                    {config.formatLabel}
                  </p>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    Online idea screening followed by build sprint and jury
                    presentations.
                  </p>
                </div>

                <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                  <Users className="h-5 w-5 text-[#1246b5]" />
                  <div className="mt-2 text-xs font-bold uppercase text-[#5c708a]">
                    Team Size Enforced
                  </div>
                  <p className="mt-1 font-mono-tech text-lg font-bold text-[#091e3a]">
                    {config.minTeamSize} – {config.maxTeamSize} Members
                  </p>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    Verified automatically before locking final submissions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CIT Institutional Profile */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-white shadow-xs">
              <img
                src="/images/cit-real-campus-2.png"
                alt="Chennai Institute of Technology campus classrooms, drone lab, and student amphitheatre"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                  <Building2 className="h-4 w-4" />
                  Verified Institutional Context
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#091e3a]">
                  {CIT_INSTITUTION_INFO.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#5c708a]">
                  Founded {CIT_INSTITUTION_INFO.foundedYear} by{" "}
                  {CIT_INSTITUTION_INFO.trustName} ·{" "}
                  {CIT_INSTITUTION_INFO.campusSize}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
                  Located at Sarathy Nagar, Kundrathur, Chennai, CIT emphasizes
                  applied industrial exposure through dedicated Centres of
                  Excellence (CoEs), prototype incubation, and hands-on research.
                </p>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-bold uppercase text-[#5c708a]">
                    Recognitions & Affiliations
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CIT_INSTITUTION_INFO.accreditations.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 rounded-md border border-[#d7e1ef] bg-[#f8fafd] px-2.5 py-1 text-xs font-medium text-[#091e3a]"
                      >
                        <Award className="h-3 w-3 text-[#1246b5]" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#d7e1ef] pt-4">
                  <div className="text-xs font-bold uppercase text-[#5c708a]">
                    CIT Centres of Excellence (citchennai.edu.in)
                  </div>
                  {CIT_INSTITUTION_INFO.centresOfExcellence.map((area) => (
                    <div
                      key={area}
                      className="flex items-center gap-2 text-xs text-[#3e526b]"
                    >
                      <Cpu className="h-3.5 w-3.5 text-[#1246b5]" />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/challenges"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1246b5] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
                  >
                    Explore Challenges
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#b6c6de] px-4 py-2.5 text-sm font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                  >
                    Register Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PreviousHackathonsSection />
    </main>
  );
}
