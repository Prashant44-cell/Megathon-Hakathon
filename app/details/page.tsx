import Link from "next/link";
import {
  CalendarDays,
  FileText,
  MapPin,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { FaqAccordion } from "@/components/faq-accordion";
import { StatusBadge } from "@/components/status-badge";
import { CIT_INSTITUTION_INFO } from "@/lib/cit-data";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function EventDetailsPage() {
  const config = await getEventConfig();

  const fmtDate = (val: string) =>
    val
      ? new Date(val).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "To be announced";

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            EVENT SPECIFICATIONS
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Event Details, Rules, Judging & FAQs
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            Everything teams need before building: schedule confirmation status,
            campus venue details, official rules, Code of Conduct, and rubric
            weights.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        {/* Dates & Venue */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
                <CalendarDays className="h-5 w-5 text-[#1246b5]" />
                Key Dates & Deadlines
              </h2>
              <StatusBadge
                variant={config.datesConfirmed ? "confirmed" : "tba"}
              >
                {config.datesConfirmed ? "Confirmed" : "To be announced"}
              </StatusBadge>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Registration Opens", fmtDate(config.registrationOpenAt)],
                ["Registration Cutoff", fmtDate(config.registrationCloseAt)],
                [
                  "Final Submission Deadline",
                  fmtDate(config.submissionDeadlineAt),
                ],
                ["Final Jury Presentations", fmtDate(config.finaleDateAt)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border-b border-[#d7e1ef] pb-2.5 last:border-0"
                >
                  <dt className="font-medium text-[#5c708a]">{label}</dt>
                  <dd className="font-mono-tech font-semibold text-[#091e3a]">
                    {config.datesConfirmed ? value : "To be announced"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
                <MapPin className="h-5 w-5 text-[#1246b5]" />
                Venue & Format
              </h2>
              <StatusBadge
                variant={config.venueConfirmed ? "confirmed" : "proposed"}
              >
                {config.venueConfirmed ? "Confirmed Venue" : "Campus TBA"}
              </StatusBadge>
            </div>
            <p className="mt-4 text-sm font-semibold text-[#091e3a]">
              {config.venueName}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#3e526b]">
              Verified Campus Address: {CIT_INSTITUTION_INFO.addressLines.join(" ")}
            </p>
            <div className="mt-4 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3.5 text-xs text-[#3e526b]">
              <strong>Format:</strong> {config.formatLabel} ·{" "}
              <strong>Team Limit:</strong> {config.minTeamSize}–
              {config.maxTeamSize} members.
            </div>
            <Link
              href="/contact"
              className="mt-4 inline-block text-xs font-bold text-[#1246b5] hover:underline"
            >
              Open CIT campus map & directions →
            </Link>
          </div>
        </section>

        {/* Judging Process & Rubric */}
        <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#091e3a]">
                <Scale className="h-5 w-5 text-[#1246b5]" />
                Judging Process & 100-Point Rubric
              </h2>
              <p className="mt-1 text-sm text-[#3e526b]">
                Projects pass automated eligibility & team-size verification,
                shortlist screening, and assigned jury rubric evaluation.
              </p>
            </div>
            <span className="font-mono-tech rounded-lg bg-[#e8f0fe] px-3 py-1.5 text-xs font-bold text-[#1246b5]">
              Total: 100 Points
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {config.rubric.map((crit) => (
              <div
                key={crit.id}
                className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#091e3a]">
                    {crit.name}
                  </span>
                  <span className="font-mono-tech rounded bg-[#091e3a] px-2 py-0.5 text-xs font-bold text-white">
                    {crit.weight} pts
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#1246b5]"
                    style={{ width: `${crit.weight}%` }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#3e526b]">
                  {crit.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Rules & Code of Conduct */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
              <FileText className="h-5 w-5 text-[#1246b5]" />
              Participation Rules
            </h2>
            <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#3e526b]">
              {config.rulesText}
            </pre>
          </div>

          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              Code of Conduct
            </h2>
            <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#3e526b]">
              {config.codeOfConductText}
            </pre>
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#091e3a]">
            Frequently Asked Questions
          </h2>
          <p className="mt-1 mb-5 text-sm text-[#3e526b]">
            Answers covering eligibility, team invite codes, submissions, and
            how confirmed vs proposed information works.
          </p>
          <FaqAccordion faqs={config.faqs} />
        </section>
      </div>
    </main>
  );
}
