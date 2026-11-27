import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flag,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
  const config = await getEventConfig();

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
              HACKATHON ROADMAP
            </span>
            <StatusBadge
              variant={config.datesConfirmed ? "confirmed" : "tba"}
            >
              {config.datesConfirmed
                ? "Confirmed Schedule"
                : "Dates To Be Announced / Proposed"}
            </StatusBadge>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Megathon Event Timeline
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            Follow every stage from initial registration and idea submission to
            shortlisting, development, final jury presentations, and results.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <ol className="relative space-y-6 border-l-2 border-[#b6c6de] pl-6 sm:pl-8">
          {config.timeline.map((phase) => {
            const isActive = phase.status === "active";
            const isCompleted = phase.status === "completed";
            return (
              <li key={phase.id} className="relative">
                <span
                  className={`absolute top-6 -left-[35px] flex h-6 w-6 items-center justify-center rounded-full border-2 sm:-left-[43px] ${
                    isCompleted
                      ? "border-emerald-700 bg-emerald-600 text-white"
                      : isActive
                        ? "border-[#1246b5] bg-[#1246b5] text-white"
                        : "border-[#b6c6de] bg-white text-[#5c708a]"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : isActive ? (
                    <Flag className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                </span>

                <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-xs font-bold text-[#1246b5]">
                        PHASE 0{phase.step}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5c708a]">
                        <CalendarDays className="h-3.5 w-3.5 text-[#1246b5]" />
                        {phase.dateLabel}
                      </span>
                    </div>
                    <StatusBadge
                      variant={
                        isCompleted || isActive
                          ? "confirmed"
                          : phase.status === "tba"
                            ? "tba"
                            : "proposed"
                      }
                    >
                      {phase.status === "tba"
                        ? "To be announced"
                        : phase.status === "active"
                          ? "Currently Active"
                          : phase.status === "completed"
                            ? "Completed"
                            : "Upcoming"}
                    </StatusBadge>
                  </div>

                  <h2 className="mt-3 font-display text-2xl font-bold text-[#091e3a]">
                    {phase.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#3e526b]">
                    {phase.description}
                  </p>
                  <div className="mt-4 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] px-4 py-2.5 text-xs text-[#091e3a]">
                    <strong>Milestone Deliverable:</strong> {phase.deliverable}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d7e1ef] bg-white p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#091e3a]">
              Ready for Phase 01?
            </h2>
            <p className="mt-1 text-sm text-[#3e526b]">
              Sign up now to receive your confirmation code and form your team.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white hover:bg-[#0e3894]"
          >
            Register for Megathon
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
