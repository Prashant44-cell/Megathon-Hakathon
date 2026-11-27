"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";

const EVENT_COLORS = [
  "bg-[#ffe4e6] border-[#fecdd3] text-[#881337] hover:bg-[#fecdd3]/70",
  "bg-[#ede9fe] border-[#ddd6fe] text-[#4c1d95] hover:bg-[#ddd6fe]/70",
  "bg-[#fef9c3] border-[#fde047] text-[#713f12] hover:bg-[#fef08a]/80",
  "bg-[#d1fae5] border-[#a7f3d0] text-[#064e3b] hover:bg-[#a7f3d0]/70",
  "bg-[#e0f2fe] border-[#bae6fd] text-[#0c4a6e] hover:bg-[#bae6fd]/70",
  "bg-[#ffedd5] border-[#fed7aa] text-[#7c2d12] hover:bg-[#fed7aa]/70",
];

function startOfWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatHourLabel(hour24: number): string {
  if (hour24 === 12) return "12 pm";
  if (hour24 > 12) return `${hour24 - 12} pm`;
  return `${hour24} am`;
}

function formatTimeRange(iso: string): string {
  const d = new Date(iso);
  const startH = String(d.getHours()).padStart(2, "0");
  const startM = String(d.getMinutes()).padStart(2, "0");
  const end = new Date(d.getTime() + 60 * 60 * 1000);
  const endH = String(end.getHours()).padStart(2, "0");
  const endM = String(end.getMinutes()).padStart(2, "0");
  return `${startH}:${startM} - ${endH}:${endM}`;
}

function getDailyConceptAndRef(opp: ParsedOpportunity) {
  const skills = opp.requiredSkills.slice(0, 3).join(", ");
  const firstStep =
    opp.checklist[0] ||
    `Review ${opp.category.toLowerCase()} rules and submission format on ${opp.sourceName}.`;
  const docs =
    opp.requiredDocs.length > 0
      ? `Prepare: ${opp.requiredDocs.join(", ")}`
      : "Prepare project abstract & team details";

  return {
    referenceWork: `${firstStep} (${docs})`,
    focusConcept: skills
      ? `${opp.domain} — Focus on ${skills} architecture, edge-case testing, and a concise demo pitch.`
      : `${opp.domain} — Focus on problem framing, core prototype build, and clear evaluation alignment.`,
  };
}

export function DeadlineCalendar({
  opportunities,
}: {
  opportunities: ParsedOpportunity[];
}) {
  const sorted = useMemo(
    () =>
      [...opportunities].sort((a, b) =>
        a.registrationDeadlineAt.localeCompare(b.registrationDeadlineAt)
      ),
    [opportunities]
  );

  const initialDate = useMemo(() => {
    const first = sorted[0]?.registrationDeadlineAt;
    return first ? new Date(first) : new Date();
  }, [sorted]);

  const [weekStart, setWeekStart] = useState<Date>(() =>
    startOfWeekMonday(initialDate)
  );
  const [selectedDay, setSelectedDay] = useState<Date>(initialDate);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + idx);
      return d;
    });
  }, [weekStart]);

  // Compact 6-row time window centered around active hours (9 am, 12 pm, 3 pm, 6 pm, 9 pm)
  const compactSlots = useMemo(
    () => [
      { label: "9 am", min: 0, max: 11 },
      { label: "12 pm", min: 12, max: 14 },
      { label: "3 pm", min: 15, max: 17 },
      { label: "6 pm", min: 18, max: 20 },
      { label: "9 pm", min: 21, max: 23 },
    ],
    []
  );

  function shiftWeek(days: number) {
    setWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + days);
      setSelectedDay(next);
      return next;
    });
  }

  const weekRangeLabel = `${weekDays[0].toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })} – ${weekDays[6].toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

  const selectedDayOpps = useMemo(
    () =>
      sorted.filter((opp) =>
        sameDay(new Date(opp.registrationDeadlineAt), selectedDay)
      ),
    [sorted, selectedDay]
  );

  return (
    <div className="space-y-6">
      {/* Unified Compact Calendar Card */}
      <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-white shadow-xs">
        {/* Compact Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#fcfdff] px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => shiftWeek(-7)}
              className="rounded-lg border border-[#d7e1ef] bg-white p-1.5 text-[#334155] transition hover:bg-[#eef3fb]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              onClick={() => shiftWeek(7)}
              className="rounded-lg border border-[#d7e1ef] bg-white p-1.5 text-[#334155] transition hover:bg-[#eef3fb]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-1 inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#091e3a]">
              <CalendarDays className="h-4 w-4 text-[#1246b5]" />
              {weekRangeLabel}
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#5c708a]">
            Click any date to view <strong>Reference Work &amp; Focus Concept</strong> · IST
          </span>
        </div>

        {/* Compact Weekly Time Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-[#e2e8f0] bg-[#f8fafd]">
              <div className="border-r border-[#eef2f6] py-2 text-center text-[10px] font-bold uppercase text-[#64748b]">
                Time
              </div>
              {weekDays.map((day) => {
                const isSelected = sameDay(day, selectedDay);
                const hasEvents = sorted.some((o) =>
                  sameDay(new Date(o.registrationDeadlineAt), day)
                );
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`border-r border-[#eef2f6] py-2 text-center transition last:border-r-0 ${
                      isSelected
                        ? "bg-[#e8f0fe] text-[#1246b5]"
                        : "hover:bg-[#eef3fb]/60"
                    }`}
                  >
                    <div className="text-[10px] font-semibold uppercase text-[#64748b]">
                      {day.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                    <div className="font-display text-base font-extrabold leading-tight text-[#091e3a]">
                      {day.getDate()}
                    </div>
                    <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-[#64748b]">
                      <span>
                        {day.toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                      {hasEvents && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1246b5]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-[#eef2f6]">
              {compactSlots.map((slot) => (
                <div
                  key={slot.label}
                  className="grid min-h-[58px] grid-cols-[64px_repeat(7,minmax(0,1fr))]"
                >
                  <div className="flex items-start justify-end border-r border-[#eef2f6] pr-2.5 pt-1.5 text-[11px] font-medium text-[#64748b]">
                    {slot.label}
                  </div>
                  {weekDays.map((day, dayIdx) => {
                    const slotOpps = sorted.filter((opp) => {
                      const dt = new Date(opp.registrationDeadlineAt);
                      const h = dt.getHours();
                      return (
                        sameDay(dt, day) && h >= slot.min && h <= slot.max
                      );
                    });

                    return (
                      <div
                        key={`${slot.label}-${dayIdx}`}
                        onClick={() => setSelectedDay(day)}
                        className={`cursor-pointer border-r border-[#eef2f6] p-1 last:border-r-0 ${
                          sameDay(day, selectedDay) ? "bg-[#f8fbff]" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          {slotOpps.map((opp, oppIdx) => {
                            const colorClass =
                              EVENT_COLORS[
                                (dayIdx + oppIdx) % EVENT_COLORS.length
                              ];
                            return (
                              <Link
                                key={opp.id}
                                href={`/opportunities/${opp.id}`}
                                className={`block rounded-lg border px-2 py-1 text-left transition hover:shadow-xs ${colorClass}`}
                                title={opp.title}
                              >
                                <div className="truncate text-[11px] font-bold leading-tight">
                                  {opp.title}
                                </div>
                                <div className="font-mono-tech text-[10px] opacity-80">
                                  {formatTimeRange(opp.registrationDeadlineAt)}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Day Reference Work & Concept Focus */}
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f6] pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1246b5]">
              DAY FOCUS &amp; REFERENCE PLAN
            </p>
            <h2 className="font-display text-lg font-extrabold text-[#091e3a]">
              {selectedDay.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </h2>
          </div>
          <span className="rounded-full bg-[#f0f7ff] px-3 py-1 text-xs font-bold text-[#1246b5]">
            {selectedDayOpps.length} Scheduled Event(s)
          </span>
        </div>

        {selectedDayOpps.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {selectedDayOpps.map((opp, idx) => {
              const { referenceWork, focusConcept } =
                getDailyConceptAndRef(opp);
              const tint = [
                "bg-[#f0f7ff] border-[#cfe2ff]",
                "bg-[#effcf5] border-[#c6f1da]",
                "bg-[#f5f3ff] border-[#ddd6fe]",
                "bg-[#fffbeb] border-[#fde68a]",
              ][idx % 4];
              return (
                <div
                  key={opp.id}
                  className={`rounded-xl border p-4 ${tint}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#1246b5]">
                      {opp.category} · {formatHourLabel(new Date(opp.registrationDeadlineAt).getHours())}
                    </span>
                    {opp.isCitHosted && (
                      <StatusBadge variant="confirmed">CIT Hosted</StatusBadge>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#091e3a]">
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="hover:text-[#1246b5] hover:underline"
                    >
                      {opp.title}
                    </Link>
                  </h3>

                  <div className="mt-3 space-y-2 text-xs text-[#334155]">
                    <div className="flex items-start gap-2 rounded-lg bg-white/80 p-2.5">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#1246b5]" />
                      <div>
                        <strong className="text-[#091e3a]">
                          Reference Work:
                        </strong>{" "}
                        {referenceWork}
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg bg-white/80 p-2.5">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <strong className="text-[#091e3a]">
                          Idea / Concept to Focus:
                        </strong>{" "}
                        {focusConcept}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 text-xs text-[#334155]">
            <div className="flex items-start gap-2.5">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#1246b5]" />
              <div>
                <strong className="text-[#091e3a]">
                  No deadline on this date — Recommended Prep Focus:
                </strong>{" "}
                Use this day to refine your GitHub portfolio, practice core DSA /
                system design concepts, and review upcoming opportunities below.
              </div>
            </div>
          </div>
        )}

        {/* Compact All-Upcoming Quick Strip */}
        <div className="mt-5 border-t border-[#eef2f6] pt-4">
          <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#5c708a]">
            All Upcoming Deadlines (Click to jump to date)
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((opp, idx) => {
              const dt = new Date(opp.registrationDeadlineAt);
              const colorClass = EVENT_COLORS[idx % EVENT_COLORS.length];
              return (
                <button
                  key={opp.id}
                  type="button"
                  onClick={() => {
                    setWeekStart(startOfWeekMonday(dt));
                    setSelectedDay(dt);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition hover:shadow-xs ${colorClass}`}
                >
                  <span className="truncate font-bold">{opp.title}</span>
                  <span className="shrink-0 font-mono-tech text-[11px]">
                    {dt.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
