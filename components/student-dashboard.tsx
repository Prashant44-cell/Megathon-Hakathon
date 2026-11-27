"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarClock,
  GraduationCap,
  Sparkles,
  X,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";

export function StudentDashboard({
  profileCompleted,
  recommended,
  tracked,
  facultyRecommended,
  approachingDeadlines,
  notifications,
}: {
  profileCompleted: boolean;
  recommended: ParsedOpportunity[];
  tracked: ParsedOpportunity[];
  facultyRecommended: ParsedOpportunity[];
  approachingDeadlines: ParsedOpportunity[];
  notifications: {
    id: string;
    title: string;
    body: string;
    actionUrl: string;
    isRead: boolean;
    isObsolete: boolean;
  }[];
}) {
  const router = useRouter();
  const [dismissingId, setDismissingId] = useState<string | null>(null);

  async function dismissRec(opportunityId: string) {
    setDismissingId(opportunityId);
    try {
      await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dismiss", opportunityId }),
      });
      router.refresh();
    } finally {
      setDismissingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Profile Completion Prompt */}
      {!profileCompleted && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-display text-base font-bold text-[#091e3a]">
                Complete your skills & interests for sharper matching
              </h2>
              <p className="mt-0.5 text-xs text-amber-950">
                Add your technical skills, preferred domains, and experience
                level so Megathon can rank relevant contests, hackathons, and
                internships.
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className="rounded-xl bg-[#091e3a] px-4 py-2 text-xs font-bold text-white"
          >
            Complete Profile →
          </Link>
        </div>
      )}

      {/* Quick Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Recommended Matches",
            val: recommended.length,
            href: "/opportunities",
          },
          {
            label: "Tracked Applications",
            val: tracked.length,
            href: "/tracker",
          },
          {
            label: "Faculty Recommended",
            val: facultyRecommended.length,
            href: "/opportunities",
          },
          {
            label: "Unread Alerts",
            val: notifications.filter((n) => !n.isRead && !n.isObsolete).length,
            href: "/notifications",
          },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-[#d7e1ef] bg-white p-4 shadow-xs hover:border-[#1246b5]"
          >
            <div className="text-xs font-bold uppercase text-[#5c708a]">
              {card.label}
            </div>
            <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#091e3a]">
              {card.val}
            </div>
          </Link>
        ))}
      </div>

      {/* Recommended Opportunities */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
            <Sparkles className="h-5 w-5 text-[#1246b5]" />
            Recommended For You
          </h2>
          <Link
            href="/opportunities"
            className="text-xs font-bold text-[#1246b5] hover:underline"
          >
            Browse all opportunities →
          </Link>
        </div>

        {recommended.length === 0 ? (
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-8 text-center text-sm text-[#5c708a]">
            No active recommendations right now. Update your preferences in{" "}
            <Link href="/profile" className="font-bold text-[#1246b5] underline">
              My Profile
            </Link>{" "}
            or explore the full catalog.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {recommended.map((opp) => (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-[11px] font-bold text-[#1246b5]">
                        {opp.category}
                      </span>
                      {opp.isCitHosted && (
                        <StatusBadge variant="confirmed">CIT Hosted</StatusBadge>
                      )}
                      {opp.isDemo && (
                        <StatusBadge variant="demo">Demo</StatusBadge>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={dismissingId === opp.id}
                      onClick={() => void dismissRec(opp.id)}
                      aria-label={`Dismiss ${opp.title}`}
                      className="rounded p-1 text-[#5c708a] hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-[#091e3a]">
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="hover:text-[#1246b5]"
                    >
                      {opp.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-[#5c708a]">
                    {opp.organizer} · {opp.mode}
                  </p>

                  {opp.match && opp.match.reasons.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {opp.match.reasons.map((reason) => (
                        <span
                          key={reason}
                          className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="mt-2 text-[11px] text-[#3e526b]">
                    <strong>Eligibility:</strong> {opp.match?.eligibilityNote}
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
                    Guidance & Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Faculty Recommendations & Deadlines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
            <GraduationCap className="h-5 w-5 text-[#1246b5]" />
            Faculty Recommendations
          </h2>
          {facultyRecommended.length === 0 ? (
            <p className="mt-3 text-sm text-[#5c708a]">
              No faculty recommendations for your department yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {facultyRecommended.map((opp) => (
                <div
                  key={opp.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/70 p-4"
                >
                  <div className="text-xs font-bold text-amber-900">
                    {opp.facultyRec?.facultyName}
                  </div>
                  <Link
                    href={`/opportunities/${opp.id}`}
                    className="mt-1 block font-display text-sm font-bold text-[#091e3a] hover:text-[#1246b5]"
                  >
                    {opp.title}
                  </Link>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    {opp.facultyRec?.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
              <CalendarClock className="h-5 w-5 text-[#1246b5]" />
              Approaching Deadlines
            </h2>
            <Link
              href="/calendar"
              className="text-xs font-bold text-[#1246b5] hover:underline"
            >
              Calendar →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {approachingDeadlines.slice(0, 4).map((opp) => (
              <Link
                key={opp.id}
                href={`/opportunities/${opp.id}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] px-3.5 py-2.5 hover:bg-[#e8f0fe]"
              >
                <span className="truncate text-xs font-bold text-[#091e3a]">
                  {opp.title}
                </span>
                <span className="shrink-0 font-mono-tech text-xs font-semibold text-[#1246b5]">
                  {new Date(opp.registrationDeadlineAt).toLocaleDateString(
                    "en-IN",
                    { day: "numeric", month: "short" }
                  )}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Notifications */}
      <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
            <Bell className="h-5 w-5 text-[#1246b5]" />
            Recent Notifications
          </h2>
          <Link
            href="/notifications"
            className="text-xs font-bold text-[#1246b5] hover:underline"
          >
            Notification Center →
          </Link>
        </div>
        {notifications.length === 0 ? (
          <p className="mt-3 text-sm text-[#5c708a]">No recent alerts.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {notifications.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                href={n.actionUrl}
                className="block rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3 hover:bg-[#e8f0fe]"
              >
                <div className="text-xs font-bold text-[#091e3a]">{n.title}</div>
                <div className="mt-0.5 text-xs text-[#3e526b]">{n.body}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
