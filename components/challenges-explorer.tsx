"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Filter,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedChallenge } from "@/lib/server-data";
import type { AuthUser } from "@/lib/auth";

export function ChallengesExplorer({
  challenges,
  initialSelectedId,
  user,
  teamInfo,
}: {
  challenges: ParsedChallenge[];
  initialSelectedId?: string;
  user: AuthUser | null;
  teamInfo: {
    id: string;
    name: string;
    isLeader: boolean;
    selectedChallengeId: string | null;
  } | null;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [themeFilter, setThemeFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId && challenges.some((c) => c.id === initialSelectedId)
      ? initialSelectedId
      : challenges[0]?.id ?? ""
  );
  const [selecting, setSelecting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);

  const themes = useMemo(
    () => ["All", ...Array.from(new Set(challenges.map((c) => c.theme)))],
    [challenges]
  );

  const difficulties = [
    "All",
    "Beginner-Friendly",
    "Intermediate",
    "Advanced",
    "All Levels",
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return challenges.filter((ch) => {
      const matchTheme = themeFilter === "All" || ch.theme === themeFilter;
      const matchDiff =
        difficultyFilter === "All" || ch.difficulty === difficultyFilter;
      const matchQuery =
        !q ||
        [ch.code, ch.theme, ch.title, ch.summary, ch.problemStatement]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchTheme && matchDiff && matchQuery;
    });
  }, [challenges, query, themeFilter, difficultyFilter]);

  const activeChallenge =
    challenges.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  async function selectForTeam(challengeId: string) {
    if (!user) {
      router.push("/register?next=/challenges");
      return;
    }
    if (!teamInfo) {
      router.push(`/dashboard?selectChallenge=${encodeURIComponent(challengeId)}`);
      return;
    }
    setSelecting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "selectChallenge", challengeId }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          msg: json.error ?? "Unable to update team challenge.",
        });
      } else {
        setFeedback({
          type: "ok",
          msg: "Challenge assigned to your team! View progress on your Dashboard.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "err", msg: "Network error while selecting challenge." });
    } finally {
      setSelecting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <label className="relative md:col-span-6">
            <span className="sr-only">Search challenges</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem statements, codes (MEG-AI-01), or themes..."
              className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-9 pl-10 text-sm text-[#091e3a] placeholder:text-[#5c708a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#5c708a] hover:bg-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm md:col-span-3">
            <Filter className="h-4 w-4 shrink-0 text-[#5c708a]" />
            <span className="sr-only">Filter by theme</span>
            <select
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#091e3a] focus:outline-none"
            >
              {themes.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Themes" : t}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm md:col-span-3">
            <Sparkles className="h-4 w-4 shrink-0 text-[#5c708a]" />
            <span className="sr-only">Filter by difficulty</span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#091e3a] focus:outline-none"
            >
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "All Difficulty Levels" : d}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c708a]">
          <span>
            Showing <strong>{filtered.length}</strong> of{" "}
            <strong>{challenges.length}</strong> problem statements
          </span>
          {(query || themeFilter !== "All" || difficultyFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setThemeFilter("All");
                setDifficultyFilter("All");
              }}
              className="font-semibold text-[#1246b5] hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Master-Detail Split */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-[#5c708a]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#091e3a]">
            No challenges matched your filters
          </h2>
          <p className="mt-1 text-sm text-[#3e526b]">
            Try broadening your keyword search or clearing the theme filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* List Column */}
          <div className="space-y-3 lg:col-span-5">
            {filtered.map((ch, idx) => {
              const isSelected = activeChallenge?.id === ch.id;
              const isTeamPick = teamInfo?.selectedChallengeId === ch.id;
              const pastelCards = [
                "bg-[#f0f7ff] border-[#cfe2ff] hover:border-[#93c5fd]",
                "bg-[#effcf5] border-[#c6f1da] hover:border-[#6ee7b7]",
                "bg-[#f5f3ff] border-[#ddd6fe] hover:border-[#c4b5fd]",
                "bg-[#fffbeb] border-[#fde68a] hover:border-[#fcd34d]",
                "bg-[#fff1f2] border-[#fecdd3] hover:border-[#fda4af]",
                "bg-[#ecfeff] border-[#cffafe] hover:border-[#67e8f9]",
              ];
              const cardTint = pastelCards[idx % pastelCards.length];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ch.id);
                    setFeedback(null);
                  }}
                  className={`w-full rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${cardTint} ${
                    isSelected
                      ? "ring-2 ring-[#1246b5]/30 shadow-sm"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-xs font-bold text-[#1246b5]">
                      {ch.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isTeamPick && (
                        <StatusBadge variant="confirmed">Team Pick</StatusBadge>
                      )}
                      <StatusBadge variant={ch.isSample ? "proposed" : "confirmed"}>
                        {ch.isSample ? "Sample / Proposed" : "Confirmed"}
                      </StatusBadge>
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#5c708a]">
                    {ch.theme}
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#091e3a]">
                    {ch.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#3e526b]">
                    {ch.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#1246b5]">
                    <span>Difficulty: {ch.difficulty}</span>
                    <span className="inline-flex items-center gap-0.5">
                      Inspect details
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          {activeChallenge && (
            <div className="lg:col-span-7">
              <div className="sticky top-28 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d7e1ef] pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech rounded-md bg-[#091e3a] px-2.5 py-1 text-xs font-semibold text-white">
                      {activeChallenge.code}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                      {activeChallenge.theme}
                    </span>
                  </div>
                  <StatusBadge
                    variant={activeChallenge.isSample ? "proposed" : "confirmed"}
                  >
                    {activeChallenge.isSample
                      ? "Sample / Proposed Track"
                      : "Confirmed Official Track"}
                  </StatusBadge>
                </div>

                <h2 className="mt-4 font-display text-2xl font-extrabold text-[#091e3a] sm:text-3xl">
                  {activeChallenge.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
                  {activeChallenge.problemStatement}
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#091e3a]">
                      <Target className="h-4 w-4 text-[#1246b5]" />
                      Technical Requirements
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#3e526b]">
                      {activeChallenge.requirements.map((req) => (
                        <li key={req} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1246b5]" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#091e3a]">
                      <ClipboardCheck className="h-4 w-4 text-[#1246b5]" />
                      Expected Deliverables
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#3e526b]">
                      {activeChallenge.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                  <h3 className="font-display text-sm font-bold text-[#091e3a]">
                    Track Evaluation Criteria
                  </h3>
                  <ul className="mt-2 grid gap-2 text-xs text-[#3e526b] sm:grid-cols-2">
                    {activeChallenge.evaluationCriteria.map((crit) => (
                      <li
                        key={crit}
                        className="rounded-lg border border-[#d7e1ef] bg-white px-3 py-2 font-medium text-[#091e3a]"
                      >
                        {crit}
                      </li>
                    ))}
                  </ul>
                </div>

                {feedback && (
                  <div
                    role="alert"
                    className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
                      feedback.type === "ok"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : "border-red-300 bg-red-50 text-red-900"
                    }`}
                  >
                    {feedback.msg}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#d7e1ef] pt-5">
                  {!user ? (
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
                    >
                      Register to Select This Challenge
                    </Link>
                  ) : !teamInfo ? (
                    <Link
                      href={`/dashboard?selectChallenge=${encodeURIComponent(activeChallenge.id)}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
                    >
                      Create or Join a Team to Select
                    </Link>
                  ) : teamInfo.selectedChallengeId === activeChallenge.id ? (
                    <Link
                      href="/submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Selected by {teamInfo.name} · Open Submission
                    </Link>
                  ) : teamInfo.isLeader ? (
                    <button
                      type="button"
                      disabled={selecting}
                      onClick={() => selectForTeam(activeChallenge.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894] disabled:opacity-50"
                    >
                      {selecting
                        ? "Assigning challenge..."
                        : `Select for ${teamInfo.name}`}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#5c708a]">
                      Only your Team Leader can switch {teamInfo.name}&apos;s
                      challenge.
                    </span>
                  )}

                  <Link
                    href="/details"
                    className="text-xs font-bold text-[#1246b5] hover:underline"
                  >
                    Review rules & judging rubric
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
