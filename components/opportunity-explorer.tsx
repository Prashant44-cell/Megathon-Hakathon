"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";
import type { AuthUser } from "@/lib/auth";

export function OpportunityExplorer({
  initialOpportunities,
  user,
  initialQuery = "",
  initialCategory = "All",
}: {
  initialOpportunities: ParsedOpportunity[];
  user: AuthUser | null;
  initialQuery?: string;
  initialCategory?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [domain, setDomain] = useState("All");
  const [mode, setMode] = useState("All");
  const [cost, setCost] = useState("All");
  const [format, setFormat] = useState("All");
  const [eligibilityFilter, setEligibilityFilter] = useState("All");
  const [sort, setSort] = useState<"deadline" | "relevance" | "recent">(
    user ? "relevance" : "deadline"
  );
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [nowMs] = useState(() => Date.now());
  const pageSize = 9;

  const domains = useMemo(
    () => [
      "All",
      ...Array.from(new Set(initialOpportunities.map((o) => o.domain))),
    ],
    [initialOpportunities]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialOpportunities.filter((o) => {
      if (category !== "All" && o.category !== category) return false;
      if (domain !== "All" && o.domain !== domain) return false;
      if (mode !== "All" && o.mode !== mode) return false;
      if (cost === "Free" && !o.isFree) return false;
      if (cost === "Paid" && o.isFree) return false;
      if (format !== "All" && o.participationFormat !== format) return false;
      if (
        eligibilityFilter === "Eligible" &&
        o.match?.eligibilityStatus !== "eligible"
      ) {
        return false;
      }
      if (
        eligibilityFilter === "CIT Hosted" &&
        !o.isCitHosted
      ) {
        return false;
      }
      if (
        q &&
        ![
          o.title,
          o.organizer,
          o.category,
          o.domain,
          o.description,
          o.location,
          o.requiredSkills.join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "relevance") {
        return (b.match?.score ?? 0) - (a.match?.score ?? 0);
      }
      if (sort === "recent") {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return a.registrationDeadlineAt.localeCompare(b.registrationDeadlineAt);
    });
  }, [
    initialOpportunities,
    query,
    category,
    domain,
    mode,
    cost,
    format,
    eligibilityFilter,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function resetFilters() {
    setQuery("");
    setCategory("All");
    setDomain("All");
    setMode("All");
    setCost("All");
    setFormat("All");
    setEligibilityFilter("All");
    setPage(1);
  }

  async function toggleSave(opp: ParsedOpportunity) {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusyId(opp.id);
    setToast("");
    try {
      const isSaved = Boolean(opp.userApplication);
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isSaved
            ? { action: "remove", opportunityId: opp.id }
            : { opportunityId: opp.id, status: "Saved" }
        ),
      });
      if (res.ok) {
        setToast(
          isSaved
            ? `Removed "${opp.title}" from saved tracker.`
            : `Saved "${opp.title}" to your Application Tracker.`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Combinable Filters */}
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <label className="relative md:col-span-6">
            <span className="sr-only">Search opportunities</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search skills (Python, TypeScript), organizers, domains, locations..."
              className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs md:col-span-3">
            <Filter className="h-4 w-4 shrink-0 text-[#5c708a]" />
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent font-semibold text-[#091e3a] focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Coding Contest">Coding Contest</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Research Challenge">Research Challenge</option>
              <option value="Internship">Internship</option>
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs md:col-span-3">
            <Sparkles className="h-4 w-4 shrink-0 text-[#5c708a]" />
            <span className="sr-only">Sort order</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="w-full bg-transparent font-semibold text-[#091e3a] focus:outline-none"
            >
              <option value="deadline">Sort: Nearest Deadline</option>
              <option value="relevance">Sort: Best Profile Match</option>
              <option value="recent">Sort: Recently Added</option>
            </select>
          </label>
        </div>

        {/* Secondary Filter Strip */}
        <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-5">
          <select
            aria-label="Filter by domain"
            value={domain}
            onChange={(e) => {
              setDomain(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
          >
            {domains.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Domains" : d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by mode"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
          >
            <option value="All">All Modes</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select
            aria-label="Filter by cost"
            value={cost}
            onChange={(e) => {
              setCost(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
          >
            <option value="All">Free & Paid</option>
            <option value="Free">Free Only</option>
            <option value="Paid">Paid Only</option>
          </select>

          <select
            aria-label="Filter by participation format"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
          >
            <option value="All">Individual & Team</option>
            <option value="Individual">Individual</option>
            <option value="Team">Team</option>
            <option value="Both">Individual or Team</option>
          </select>

          <select
            aria-label="Filter by eligibility or host"
            value={eligibilityFilter}
            onChange={(e) => {
              setEligibilityFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
          >
            <option value="All">All Eligibility</option>
            <option value="Eligible">Confirmed Eligible</option>
            <option value="CIT Hosted">CIT Hosted Only</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c708a]">
          <span>
            Showing <strong>{filtered.length}</strong> opportunities
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-bold text-[#1246b5] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Results Grid */}
      {paged.length === 0 ? (
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-[#5c708a]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#091e3a]">
            No opportunities match your filters
          </h2>
          <p className="mt-1 text-sm text-[#3e526b]">
            Try clearing a category, mode, or keyword filter to broaden results.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paged.map((opp, idx) => {
              const saved = Boolean(opp.userApplication);
              const daysLeft = Math.ceil(
                (new Date(opp.registrationDeadlineAt).getTime() - nowMs) /
                  86400_000
              );
              const closingSoon = daysLeft >= 0 && daysLeft <= 4;
              const pastelThemes = [
                "bg-[#f0f7ff] border-[#cfe2ff] hover:border-[#93c5fd]",
                "bg-[#effcf5] border-[#c6f1da] hover:border-[#6ee7b7]",
                "bg-[#f5f3ff] border-[#ddd6fe] hover:border-[#c4b5fd]",
                "bg-[#fffbeb] border-[#fde68a] hover:border-[#fcd34d]",
                "bg-[#fff1f2] border-[#fecdd3] hover:border-[#fda4af]",
                "bg-[#ecfeff] border-[#cffafe] hover:border-[#67e8f9]",
              ];
              const cardTheme = pastelThemes[idx % pastelThemes.length];

              return (
                <article
                  key={opp.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardTheme}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-[11px] font-bold text-[#1246b5]">
                          {opp.category}
                        </span>
                        {opp.isCitHosted && (
                          <StatusBadge variant="confirmed">
                            CIT Hosted
                          </StatusBadge>
                        )}
                        {opp.facultyRec && (
                          <StatusBadge variant="proposed">
                            Faculty Recommended
                          </StatusBadge>
                        )}
                        {closingSoon && (
                          <StatusBadge variant="proposed">
                            Closing Soon
                          </StatusBadge>
                        )}
                        {opp.isDemo && (
                          <StatusBadge variant="demo">Demo Data</StatusBadge>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={busyId === opp.id}
                        onClick={() => void toggleSave(opp)}
                        aria-label={
                          saved ? `Remove ${opp.title}` : `Save ${opp.title}`
                        }
                        className={`rounded-lg border p-1.5 ${
                          saved
                            ? "border-[#1246b5] bg-[#e8f0fe] text-[#1246b5]"
                            : "border-[#d7e1ef] text-[#5c708a] hover:bg-[#f8fafd]"
                        }`}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={saved ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold text-[#091e3a]">
                      <Link
                        href={`/opportunities/${opp.id}`}
                        className="hover:text-[#1246b5]"
                      >
                        {opp.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs font-semibold text-[#5c708a]">
                      {opp.organizer} · Source: {opp.sourceName}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#3e526b]">
                      {opp.description}
                    </p>

                    {/* Match Reasons */}
                    {user && opp.match && opp.match.reasons.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {opp.match.reasons.slice(0, 2).map((reason) => (
                          <span
                            key={reason}
                            className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Eligibility Summary */}
                    <div className="mt-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] px-3 py-2 text-[11px] text-[#3e526b]">
                      <strong className="text-[#091e3a]">
                        {opp.match?.eligibilityStatus === "eligible"
                          ? "Eligible:"
                          : opp.match?.eligibilityStatus === "ineligible"
                            ? "Not Eligible:"
                            : "Verify Eligibility:"}
                      </strong>{" "}
                      {opp.match?.eligibilityNote || opp.eligibilitySummary}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#d7e1ef] pt-3 text-xs">
                    <div className="flex items-center gap-1.5 font-mono-tech font-semibold text-[#091e3a]">
                      <CalendarClock className="h-3.5 w-3.5 text-[#1246b5]" />
                      <span>
                        {new Date(opp.registrationDeadlineAt).toLocaleDateString(
                          "en-IN",
                          { day: "numeric", month: "short", year: "numeric" }
                        )}
                      </span>
                    </div>
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="inline-flex items-center gap-1 font-bold text-[#1246b5] hover:underline"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#d7e1ef] bg-white px-3 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                Previous
              </button>
              <span className="font-mono-tech text-xs font-semibold text-[#3e526b]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#d7e1ef] bg-white px-3 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
