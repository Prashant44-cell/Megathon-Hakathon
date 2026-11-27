"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AlertCircle,
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Compass,
  Database,
  Download,
  ExternalLink,
  GitMerge,
  Layers,
  Plus,
  RefreshCw,
  Save,
  Scale,
  Settings,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
  Users,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type {
  ParsedChallenge,
  ParsedEventConfig,
  ParsedOpportunity,
} from "@/lib/server-data";
import type { PrizeTier, TimelinePhase } from "@/lib/cit-data";

type AdminTab =
  | "opportunities"
  | "sources"
  | "users_audit"
  | "config"
  | "prizes_timeline"
  | "challenges"
  | "announcements"
  | "participants_teams"
  | "judging"
  | "results";

interface AdminProps {
  data: {
    config: ParsedEventConfig;
    challenges: ParsedChallenge[];
    users: {
      id: string;
      email: string;
      role: string;
      fullName: string;
      college: string;
      department: string;
      yearOfStudy: string;
      phone: string;
      registrationCode: string;
      createdAt: string;
    }[];
    judges: {
      id: string;
      email: string;
      role: string;
      fullName: string;
      department: string;
    }[];
    teams: {
      id: string;
      name: string;
      inviteCode: string;
      shortlistStatus: string;
      isDemo: boolean;
      members: { id: string; fullName: string; registrationCode: string }[];
      challenge: { id: string; code: string; title: string } | null;
      submissionStatus: string;
    }[];
    submissions: {
      id: string;
      teamId: string;
      teamName: string;
      shortlistStatus: string;
      challengeTitle: string;
      challengeCode: string;
      title: string;
      repoUrl: string;
      demoUrl: string;
      presentationFile: { id: string; filename: string; byteSize: number } | null;
      status: string;
      isDemo: boolean;
      assignedJudgeIds: string[];
      evaluationsCount: number;
      finalEvaluationsCount: number;
      averageScore: number | null;
    }[];
    announcements: {
      id: string;
      title: string;
      body: string;
      category: string;
      isPinned: boolean;
      createdAt: string;
    }[];
    publishedResults: {
      id: string;
      rank: number;
      awardTitle: string;
      teamId: string | null;
      submissionId: string | null;
      teamName: string;
      projectTitle: string;
      challengeTitle: string;
      finalScore: number;
      summary: string;
      isDemo: boolean;
    }[];
    opportunities: ParsedOpportunity[];
    sources: {
      id: string;
      name: string;
      adapterType: string;
      feedUrl: string;
      isEnabled: boolean;
      lastSyncAt: string | null;
      lastSyncStatus: string;
      lastSyncMessage: string;
      itemsImported: number;
    }[];
    importLogs: {
      id: string;
      sourceId: string;
      status: string;
      fetchedCount: number;
      importedCount: number;
      duplicateCount: number;
      errorMessage: string;
      createdAt: string;
    }[];
    reports: {
      id: string;
      opportunityId: string;
      reportedByUserId: string;
      reason: string;
      details: string;
      status: string;
      createdAt: string;
    }[];
    facultyUsers: {
      id: string;
      email: string;
      fullName: string;
      department: string;
    }[];
    facultyAssignments: {
      id: string;
      facultyUserId: string;
      department: string;
      academicYear: string;
    }[];
    auditLogs: {
      id: string;
      actorUserId: string;
      action: string;
      targetType: string;
      targetId: string;
      summary: string;
      createdAt: string;
    }[];
  };
}

export function AdminDashboard({ data }: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("opportunities");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Opportunity Editor & Moderation State
  const [oppId, setOppId] = useState("");
  const [oppTitle, setOppTitle] = useState("");
  const [oppOrganizer, setOppOrganizer] = useState("");
  const [oppSourceName, setOppSourceName] = useState("CIT Curated Feed");
  const [oppSourceUrl, setOppSourceUrl] = useState("https://www.citchennai.edu.in/");
  const [oppApplyUrl, setOppApplyUrl] = useState("https://www.citchennai.edu.in/");
  const [oppCategory, setOppCategory] = useState<
    "Coding Contest" | "Hackathon" | "Research Challenge" | "Internship"
  >("Hackathon");
  const [oppDomain, setOppDomain] = useState("AI & Data Science");
  const [oppDescription, setOppDescription] = useState("");
  const [oppSkills, setOppSkills] = useState("Python, React");
  const [oppEligibilitySummary, setOppEligibilitySummary] = useState(
    "Open to CIT undergraduate engineering students"
  );
  const [oppEligibilityConfirmed, setOppEligibilityConfirmed] = useState(true);
  const [oppYears, setOppYears] = useState("2nd Year, 3rd Year, 4th Year");
  const [oppDepts, setOppDepts] = useState("ALL");
  const [oppDeadline, setOppDeadline] = useState("2026-12-15T18:00:00+05:30");
  const [oppMode, setOppMode] = useState<"Online" | "Offline" | "Hybrid">("Online");
  const [oppVenue, setOppVenue] = useState("");
  const [oppLocation, setOppLocation] = useState("Online");
  const [oppFormat, setOppFormat] = useState<"Individual" | "Team" | "Both">("Team");
  const [oppRewardSummary, setOppRewardSummary] = useState("");
  const [oppStatus, setOppStatus] = useState<
    "verified" | "pending" | "stale" | "archived"
  >("verified");
  const [oppIsDemo, setOppIsDemo] = useState(true);
  const [dupId, setDupId] = useState("");
  const [primaryId, setPrimaryId] = useState(data.opportunities[0]?.id ?? "");

  // Sources & Ingestion State
  const [srcName, setSrcName] = useState("");
  const [srcAdapter, setSrcAdapter] = useState<
    "manual" | "csv" | "json_feed" | "rss_feed"
  >("json_feed");
  const [srcUrl, setSrcUrl] = useState("");
  const [importSourceId, setImportSourceId] = useState(data.sources[0]?.id ?? "");
  const [importFormat, setImportFormat] = useState<"json" | "csv">("json");
  const [importPayload, setImportPayload] = useState(
    `[
  {
    "title": "Demo AI Systems Challenge 2026",
    "organizer": "Partner Academic Network",
    "sourceUrl": "https://example.org/demo-ai-2026",
    "category": "Research Challenge",
    "domain": "AI & Data Science",
    "registrationDeadlineAt": "2026-12-20T18:00:00+05:30",
    "mode": "Online",
    "location": "Online",
    "description": "Sample batch-imported research challenge for testing deduplication.",
    "requiredSkills": ["Python", "PyTorch"],
    "isDemo": true
  }
]`
  );

  // Faculty Assignment State
  const [assignFacultyId, setAssignFacultyId] = useState(
    data.facultyUsers[0]?.id ?? ""
  );
  const [assignDept, setAssignDept] = useState("Computer Science & Engineering");
  const [assignYear, setAssignYear] = useState("ALL");

  // Event Config Form State
  const [cfg, setCfg] = useState<ParsedEventConfig>(data.config);
  const [prizes, setPrizes] = useState<PrizeTier[]>(data.config.prizes);
  const [timeline, setTimeline] = useState<TimelinePhase[]>(
    data.config.timeline
  );

  // Challenge Editor State
  const [editingChallengeId, setEditingChallengeId] = useState("");
  const [chCode, setChCode] = useState("");
  const [chTheme, setChTheme] = useState("AI & Smart Campus");
  const [chTitle, setChTitle] = useState("");
  const [chSummary, setChSummary] = useState("");
  const [chStatement, setChStatement] = useState("");
  const [chReqs, setChReqs] = useState("");
  const [chDeliverables, setChDeliverables] = useState("");
  const [chCriteria, setChCriteria] = useState("");
  const [chDifficulty, setChDifficulty] = useState<
    "Beginner-Friendly" | "Intermediate" | "Advanced" | "All Levels"
  >("Intermediate");
  const [chIsSample, setChIsSample] = useState(false);

  // Announcement State
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annCat, setAnnCat] = useState<
    "Schedule" | "Rules" | "Judging" | "General"
  >("Schedule");
  const [annPinned, setAnnPinned] = useState(true);

  // Judge Creation State
  const [judgeName, setJudgeName] = useState("");
  const [judgeEmail, setJudgeEmail] = useState("");
  const [judgeDept, setJudgeDept] = useState("Computer Science & Engineering");
  const [judgePass, setJudgePass] = useState("");

  // Participant Search
  const [userSearch, setUserSearch] = useState("");

  // Results Builder State
  const officialExisting = data.publishedResults.filter((r) => !r.isDemo);
  const [resultRows, setResultRows] = useState(
    officialExisting.length > 0
      ? officialExisting.map((r) => ({
          rank: r.rank,
          awardTitle: r.awardTitle,
          teamId: r.teamId,
          submissionId: r.submissionId,
          teamName: r.teamName,
          projectTitle: r.projectTitle,
          challengeTitle: r.challengeTitle,
          finalScore: r.finalScore,
          summary: r.summary,
        }))
      : data.submissions.slice(0, 3).map((s, idx) => ({
          rank: idx + 1,
          awardTitle:
            idx === 0
              ? "First Place"
              : idx === 1
                ? "Second Place"
                : "Third Place",
          teamId: s.teamId,
          submissionId: s.id,
          teamName: s.teamName,
          projectTitle: s.title,
          challengeTitle: s.challengeTitle,
          finalScore: s.averageScore ?? 85 - idx * 3,
          summary: `Built for ${s.challengeCode}: ${s.title}`,
        }))
  );
  const [publishLive, setPublishLive] = useState(data.config.resultsPublished);

  async function adminAction(
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    if (busy) return false;
    setBusy(true);
    setError("");
    setToast("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Organizer update failed.");
        return false;
      }
      setToast(successMsg);
      router.refresh();
      return true;
    } catch {
      setError("Network error while saving organizer settings.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveEventConfig(e?: FormEvent) {
    if (e) e.preventDefault();
    await adminAction(
      {
        action: "updateConfig",
        eventName: cfg.eventName,
        editionLabel: cfg.editionLabel,
        tagline: cfg.tagline,
        formatLabel: cfg.formatLabel,
        datesConfirmed: cfg.datesConfirmed,
        prizesConfirmed: cfg.prizesConfirmed,
        resultsPublished: cfg.resultsPublished,
        showDemoShowcase: cfg.showDemoShowcase,
        registrationOpenAt: cfg.registrationOpenAt,
        registrationCloseAt: cfg.registrationCloseAt,
        submissionDeadlineAt: cfg.submissionDeadlineAt,
        finaleDateAt: cfg.finaleDateAt,
        venueName: cfg.venueName,
        venueConfirmed: cfg.venueConfirmed,
        organizerContactEmail: cfg.organizerContactEmail,
        organizerContactPhone: cfg.organizerContactPhone,
        organizerContactConfirmed: cfg.organizerContactConfirmed,
        minTeamSize: Number(cfg.minTeamSize),
        maxTeamSize: Number(cfg.maxTeamSize),
        prizes,
        timeline,
        sponsors: cfg.sponsors,
        rulesText: cfg.rulesText,
        codeOfConductText: cfg.codeOfConductText,
      },
      "Event configuration saved across platform!"
    );
  }

  function loadChallengeIntoEditor(ch: ParsedChallenge) {
    setEditingChallengeId(ch.id);
    setChCode(ch.code);
    setChTheme(ch.theme);
    setChTitle(ch.title);
    setChSummary(ch.summary);
    setChStatement(ch.problemStatement);
    setChReqs(ch.requirements.join("\n"));
    setChDeliverables(ch.deliverables.join("\n"));
    setChCriteria(ch.evaluationCriteria.join("\n"));
    setChDifficulty(
      ch.difficulty as
        | "Beginner-Friendly"
        | "Intermediate"
        | "Advanced"
        | "All Levels"
    );
    setChIsSample(ch.isSample);
  }

  function exportParticipantsCsv() {
    const headers = [
      "RegistrationCode",
      "FullName",
      "Email",
      "Role",
      "College",
      "Department",
      "Year",
    ];
    const rows = data.users.map((u) =>
      [
        u.registrationCode,
        u.fullName,
        u.email,
        u.role,
        u.college,
        u.department,
        u.yearOfStudy,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "megathon-participants.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function autoRankFromScores() {
    const sorted = [...data.submissions].sort(
      (a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0)
    );
    setResultRows(
      sorted.slice(0, 5).map((s, idx) => ({
        rank: idx + 1,
        awardTitle:
          idx === 0
            ? "First Place"
            : idx === 1
              ? "Second Place"
              : idx === 2
                ? "Third Place"
                : `Finalist Rank #${idx + 1}`,
        teamId: s.teamId,
        submissionId: s.id,
        teamName: s.teamName,
        projectTitle: s.title,
        challengeTitle: s.challengeTitle,
        finalScore: s.averageScore ?? 0,
        summary: `Evaluated submission for ${s.challengeCode} (${s.finalEvaluationsCount} finalized judge review(s)).`,
      }))
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Settings }[] = [
    { id: "opportunities", label: "Opportunities & Moderation", icon: Compass },
    { id: "sources", label: "Sources & Ingestion", icon: Database },
    { id: "users_audit", label: "Roles, Faculty & Audit", icon: ShieldCheck },
    { id: "config", label: "CIT Event Config", icon: Settings },
    { id: "prizes_timeline", label: "Prizes & Timeline", icon: Calendar },
    { id: "challenges", label: "CIT Challenges", icon: Layers },
    { id: "announcements", label: "Announcements", icon: Bell },
    { id: "participants_teams", label: "Participants & Teams", icon: Users },
    { id: "judging", label: "Submissions & Judges", icon: Scale },
    { id: "results", label: "Results Publication", icon: Trophy },
  ];

  const filteredUsers = data.users.filter((u) =>
    [u.fullName, u.email, u.college, u.department, u.registrationCode]
      .join(" ")
      .toLowerCase()
      .includes(userSearch.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: "Opportunities",
            val: data.opportunities.length,
          },
          {
            label: "Open Reports",
            val: data.reports.filter((r) => r.status === "open").length,
          },
          {
            label: "Students",
            val: data.users.filter(
              (u) => u.role === "student" || u.role === "participant"
            ).length,
          },
          { label: "CIT Teams", val: data.teams.length },
          {
            label: "Final Submissions",
            val: data.submissions.filter((s) => s.status === "submitted").length,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#d7e1ef] bg-white p-4 shadow-xs"
          >
            <div className="text-xs font-bold uppercase text-[#5c708a]">
              {kpi.label}
            </div>
            <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#091e3a]">
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Organizer sections"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#d7e1ef] bg-white p-2"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#091e3a] text-white"
                  : "text-[#3e526b] hover:bg-[#f1f5fb]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: OPPORTUNITIES & MODERATION */}
      {tab === "opportunities" && (
        <div className="space-y-6">
          {/* Open Reports */}
          {data.reports.filter((r) => r.status === "open").length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <h2 className="font-display text-base font-bold text-amber-950">
                Student Issue Reports (
                {data.reports.filter((r) => r.status === "open").length})
              </h2>
              <div className="mt-3 space-y-2">
                {data.reports
                  .filter((r) => r.status === "open")
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#091e3a]">
                          {r.reason}
                        </span>{" "}
                        <span className="text-[#5c708a]">
                          ({r.opportunityId})
                        </span>
                        {r.details && (
                          <p className="mt-0.5 text-[#3e526b]">{r.details}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            adminAction(
                              {
                                action: "resolveReport",
                                reportId: r.id,
                                status: "resolved",
                              },
                              "Report marked resolved."
                            )
                          }
                          className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            adminAction(
                              {
                                action: "resolveReport",
                                reportId: r.id,
                                status: "dismissed",
                              },
                              "Report dismissed."
                            )
                          }
                          className="rounded-lg border border-[#b6c6de] bg-white px-3 py-1 font-bold text-[#3e526b]"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Create / Edit Opportunity */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminAction(
                {
                  action: "upsertOpportunity",
                  id: oppId || undefined,
                  title: oppTitle,
                  organizer: oppOrganizer,
                  sourceName: oppSourceName,
                  sourceUrl: oppSourceUrl,
                  applyUrl: oppApplyUrl,
                  category: oppCategory,
                  domain: oppDomain,
                  description: oppDescription,
                  requiredSkills: oppSkills
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  eligibilitySummary: oppEligibilitySummary,
                  eligibilityConfirmed: oppEligibilityConfirmed,
                  eligibleYears: oppYears
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  eligibleDepartments: oppDepts
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  registrationDeadlineAt: oppDeadline,
                  mode: oppMode,
                  venue: oppVenue,
                  location: oppLocation,
                  participationFormat: oppFormat,
                  rewardSummary: oppRewardSummary,
                  verificationStatus: oppStatus,
                  isDemo: oppIsDemo,
                },
                "Opportunity listing saved."
              );
            }}
            className="space-y-4 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d7e1ef] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#091e3a]">
                  {oppId ? "Edit Opportunity Listing" : "Publish New Opportunity"}
                </h2>
                <p className="text-xs text-[#5c708a]">
                  Curate verified competitions, hackathons, research challenges,
                  or internships with explicit eligibility.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {oppId && (
                  <button
                    type="button"
                    onClick={() => {
                      setOppId("");
                      setOppTitle("");
                      setOppOrganizer("");
                      setOppDescription("");
                    }}
                    className="rounded-lg border border-[#b6c6de] px-3 py-1.5 text-xs font-bold text-[#3e526b]"
                  >
                    Clear Editor
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    adminAction(
                      { action: "closeExpired" },
                      "Closed expired opportunities & cleared obsolete reminders."
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-1.5 text-xs font-bold text-[#091e3a]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sweep Expired
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs font-semibold text-[#091e3a]">
                Title
                <input
                  required
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Organizer
                <input
                  required
                  value={oppOrganizer}
                  onChange={(e) => setOppOrganizer(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Category
                <select
                  value={oppCategory}
                  onChange={(e) =>
                    setOppCategory(e.target.value as typeof oppCategory)
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Coding Contest">Coding Contest</option>
                  <option value="Research Challenge">Research Challenge</option>
                  <option value="Internship">Internship</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Domain
                <input
                  required
                  value={oppDomain}
                  onChange={(e) => setOppDomain(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Source URL
                <input
                  required
                  type="url"
                  value={oppSourceUrl}
                  onChange={(e) => setOppSourceUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Apply URL
                <input
                  required
                  type="url"
                  value={oppApplyUrl}
                  onChange={(e) => setOppApplyUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Registration Deadline (ISO)
                <input
                  required
                  value={oppDeadline}
                  onChange={(e) => setOppDeadline(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 font-mono-tech text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Mode & Location
                <div className="mt-1 flex gap-2">
                  <select
                    value={oppMode}
                    onChange={(e) => setOppMode(e.target.value as typeof oppMode)}
                    className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                  <input
                    value={oppLocation}
                    onChange={(e) => setOppLocation(e.target.value)}
                    placeholder="Location"
                    className="w-full rounded-lg border border-[#b6c6de] px-2.5 py-2 text-xs"
                  />
                </div>
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Format & Status
                <div className="mt-1 flex gap-2">
                  <select
                    value={oppFormat}
                    onChange={(e) =>
                      setOppFormat(e.target.value as typeof oppFormat)
                    }
                    className="rounded-lg border border-[#b6c6de] bg-white px-2 py-2 text-xs"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Team">Team</option>
                    <option value="Both">Both</option>
                  </select>
                  <select
                    value={oppStatus}
                    onChange={(e) =>
                      setOppStatus(e.target.value as typeof oppStatus)
                    }
                    className="w-full rounded-lg border border-[#b6c6de] bg-white px-2 py-2 text-xs"
                  >
                    <option value="verified">verified</option>
                    <option value="pending">pending</option>
                    <option value="stale">stale</option>
                    <option value="archived">archived</option>
                  </select>
                </div>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#091e3a]">
                Required Skills (comma-separated)
                <input
                  value={oppSkills}
                  onChange={(e) => setOppSkills(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Eligible Years (comma-separated)
                <input
                  value={oppYears}
                  onChange={(e) => setOppYears(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Eligible Departments (comma-separated or ALL)
                <input
                  value={oppDepts}
                  onChange={(e) => setOppDepts(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Reward / Prize / Stipend Summary
                <input
                  value={oppRewardSummary}
                  onChange={(e) => setOppRewardSummary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[#091e3a]">
              Eligibility Summary
              <input
                required
                value={oppEligibilitySummary}
                onChange={(e) => setOppEligibilitySummary(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs font-semibold text-[#091e3a]">
              Description
              <textarea
                required
                rows={3}
                value={oppDescription}
                onChange={(e) => setOppDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#3e526b]">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={oppEligibilityConfirmed}
                    onChange={(e) => setOppEligibilityConfirmed(e.target.checked)}
                  />
                  Eligibility verified from source
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={oppIsDemo}
                    onChange={(e) => setOppIsDemo(e.target.checked)}
                  />
                  Label as Sample / Demo Listing
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1246b5] px-4 py-2 text-xs font-bold text-white hover:bg-[#0e3792]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Opportunity
              </button>
            </div>
          </form>

          {/* Merge Duplicate Tool */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#091e3a]">
              <GitMerge className="h-4 w-4 text-[#1246b5]" />
              Merge Duplicate Listings
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <select
                value={dupId}
                onChange={(e) => setDupId(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
              >
                <option value="">Select duplicate listing...</option>
                {data.opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} ({o.verificationStatus})
                  </option>
                ))}
              </select>
              <select
                value={primaryId}
                onChange={(e) => setPrimaryId(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
              >
                <option value="">Select primary listing...</option>
                {data.opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} ({o.verificationStatus})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy || !dupId || !primaryId}
                onClick={() =>
                  adminAction(
                    {
                      action: "mergeDuplicate",
                      duplicateId: dupId,
                      primaryId,
                    },
                    "Duplicate merged & archived."
                  )
                }
                className="rounded-lg bg-[#091e3a] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Merge &amp; Archive Duplicate
              </button>
            </div>
          </div>

          {/* All Opportunities Table */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-[#091e3a]">
              All Aggregated Opportunities ({data.opportunities.length})
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#d7e1ef] text-[#5c708a]">
                  <tr>
                    <th className="py-2 pr-3">Title &amp; Organizer</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Deadline</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3f9]">
                  {data.opportunities.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-[#091e3a]">
                          {o.title}
                        </div>
                        <div className="text-[11px] text-[#5c708a]">
                          {o.organizer} · {o.sourceName}
                          {o.isDemo ? " · DEMO" : ""}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">{o.category}</td>
                      <td className="py-2.5 pr-3 font-mono-tech">
                        {o.registrationDeadlineAt.slice(0, 10)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge
                          variant={
                            o.verificationStatus === "verified"
                              ? "confirmed"
                              : o.verificationStatus === "stale"
                                ? "proposed"
                                : "neutral"
                          }
                        >
                          {o.verificationStatus}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setOppId(o.id);
                              setOppTitle(o.title);
                              setOppOrganizer(o.organizer);
                              setOppSourceName(o.sourceName);
                              setOppSourceUrl(o.sourceUrl);
                              setOppApplyUrl(o.applyUrl);
                              setOppCategory(
                                o.category as typeof oppCategory
                              );
                              setOppDomain(o.domain);
                              setOppDescription(o.description);
                              setOppSkills(o.requiredSkills.join(", "));
                              setOppEligibilitySummary(o.eligibilitySummary);
                              setOppEligibilityConfirmed(
                                o.eligibilityConfirmed
                              );
                              setOppYears(o.eligibleYears.join(", "));
                              setOppDepts(o.eligibleDepartments.join(", "));
                              setOppDeadline(o.registrationDeadlineAt);
                              setOppMode(o.mode as typeof oppMode);
                              setOppVenue(o.venue);
                              setOppLocation(o.location);
                              setOppFormat(
                                o.participationFormat as typeof oppFormat
                              );
                              setOppRewardSummary(o.rewardSummary);
                              setOppStatus(
                                o.verificationStatus as typeof oppStatus
                              );
                              setOppIsDemo(o.isDemo);
                            }}
                            className="rounded border border-[#b6c6de] px-2 py-1 font-semibold text-[#091e3a]"
                          >
                            Edit
                          </button>
                          {(
                            ["verified", "stale", "archived"] as const
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={busy || o.verificationStatus === st}
                              onClick={() =>
                                adminAction(
                                  {
                                    action: "setOpportunityStatus",
                                    id: o.id,
                                    verificationStatus: st,
                                  },
                                  `Marked "${o.title}" as ${st}.`
                                )
                              }
                              className="rounded border border-[#d7e1ef] px-2 py-1 font-semibold text-[#3e526b] hover:bg-[#f1f5fb] disabled:opacity-40"
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SOURCES & BATCH INGESTION */}
      {tab === "sources" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Add Source */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminAction(
                  {
                    action: "upsertSource",
                    name: srcName,
                    adapterType: srcAdapter,
                    feedUrl: srcUrl,
                  },
                  "Opportunity source added."
                );
                setSrcName("");
                setSrcUrl("");
              }}
              className="space-y-3 rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs"
            >
              <h2 className="font-display text-base font-bold text-[#091e3a]">
                Configure Opportunity Source
              </h2>
              <label className="block text-xs font-semibold text-[#091e3a]">
                Source Name
                <input
                  required
                  value={srcName}
                  onChange={(e) => setSrcName(e.target.value)}
                  placeholder="e.g., Unstop Partner JSON Feed"
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#091e3a]">
                  Adapter Type
                  <select
                    value={srcAdapter}
                    onChange={(e) =>
                      setSrcAdapter(e.target.value as typeof srcAdapter)
                    }
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
                  >
                    <option value="json_feed">JSON Feed</option>
                    <option value="csv">CSV Batch</option>
                    <option value="rss_feed">RSS Feed</option>
                    <option value="manual">Manual Curated</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-[#091e3a]">
                  Feed / Partner URL (optional)
                  <input
                    value={srcUrl}
                    onChange={(e) => setSrcUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1246b5] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Source
              </button>
            </form>

            {/* Batch Import */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminAction(
                  {
                    action: "importBatch",
                    sourceId: importSourceId,
                    format: importFormat,
                    payloadText: importPayload,
                  },
                  "Batch import completed with deduplication."
                );
              }}
              className="space-y-3 rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs"
            >
              <h2 className="font-display text-base font-bold text-[#091e3a]">
                Run Batch Import (JSON / CSV with Deduplication)
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#091e3a]">
                  Target Source
                  <select
                    value={importSourceId}
                    onChange={(e) => setImportSourceId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
                  >
                    {data.sources.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.adapterType})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-[#091e3a]">
                  Format
                  <select
                    value={importFormat}
                    onChange={(e) =>
                      setImportFormat(e.target.value as "json" | "csv")
                    }
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
                  >
                    <option value="json">JSON Array</option>
                    <option value="csv">CSV Rows</option>
                  </select>
                </label>
              </div>
              <textarea
                rows={5}
                value={importPayload}
                onChange={(e) => setImportPayload(e.target.value)}
                className="w-full rounded-lg border border-[#b6c6de] p-2.5 font-mono-tech text-[11px]"
              />
              <button
                type="submit"
                disabled={busy || !importSourceId}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#091e3a] px-4 py-2 text-xs font-bold text-white"
              >
                <Database className="h-3.5 w-3.5" />
                Run Import Batch
              </button>
            </form>
          </div>

          {/* Configured Sources & Logs */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-[#091e3a]">
                Configured Sources ({data.sources.length})
              </h3>
              <div className="mt-3 space-y-2">
                {data.sources.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[#e3ebf6] bg-[#f8fafd] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-[#091e3a]">
                      <span>{s.name}</span>
                      <span className="rounded bg-[#eef3fb] px-2 py-0.5 text-[10px] text-[#1246b5]">
                        {s.adapterType}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#5c708a]">
                      Status: {s.lastSyncStatus} · Imported: {s.itemsImported} ·{" "}
                      {s.lastSyncMessage}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-[#091e3a]">
                Recent Import Logs
              </h3>
              <div className="mt-3 space-y-2">
                {data.importLogs.length === 0 ? (
                  <p className="text-xs text-[#5c708a]">No imports logged yet.</p>
                ) : (
                  data.importLogs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-xl border border-[#e3ebf6] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{l.sourceId}</span>
                        <StatusBadge
                          variant={
                            l.status === "success" ? "confirmed" : "proposed"
                          }
                        >
                          {l.status}
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-[11px] text-[#3e526b]">
                        Fetched: {l.fetchedCount} · Imported: {l.importedCount}{" "}
                        · Duplicates skipped: {l.duplicateCount}
                      </p>
                      {l.errorMessage && (
                        <p className="mt-1 text-[11px] text-red-700">
                          {l.errorMessage}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: USERS, FACULTY ASSIGNMENTS & AUDIT LOG */}
      {tab === "users_audit" && (
        <div className="space-y-6">
          {/* Assign Faculty Department */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminAction(
                {
                  action: "assignFacultyDept",
                  facultyUserId: assignFacultyId,
                  department: assignDept,
                  academicYear: assignYear,
                },
                "Faculty department assignment saved."
              );
            }}
            className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs"
          >
            <h2 className="font-display text-base font-bold text-[#091e3a]">
              Assign Faculty to Department / Academic Year
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <select
                value={assignFacultyId}
                onChange={(e) => setAssignFacultyId(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
              >
                {data.facultyUsers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fullName} ({f.email})
                  </option>
                ))}
              </select>
              <input
                required
                value={assignDept}
                onChange={(e) => setAssignDept(e.target.value)}
                placeholder="Department"
                className="rounded-lg border border-[#b6c6de] px-3 py-2 text-xs"
              />
              <select
                value={assignYear}
                onChange={(e) => setAssignYear(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">All Years</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
              <button
                type="submit"
                disabled={busy || !assignFacultyId}
                className="rounded-lg bg-[#1246b5] px-4 py-2 text-xs font-bold text-white"
              >
                Assign Scope
              </button>
            </div>
            {data.facultyAssignments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {data.facultyAssignments.map((a) => (
                  <span
                    key={a.id}
                    className="rounded-full border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1 text-[11px] font-semibold text-[#3e526b]"
                  >
                    {data.facultyUsers.find((f) => f.id === a.facultyUserId)
                      ?.fullName ?? a.facultyUserId}{" "}
                    → {a.department} ({a.academicYear})
                  </span>
                ))}
              </div>
            )}
          </form>

          {/* Role Management */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-[#091e3a]">
              User Role Management ({data.users.length})
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#d7e1ef] text-[#5c708a]">
                  <tr>
                    <th className="py-2 pr-3">Name &amp; Email</th>
                    <th className="py-2 pr-3">Department</th>
                    <th className="py-2 pr-3">Current Role</th>
                    <th className="py-2 text-right">Change Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3f9]">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2 pr-3">
                        <div className="font-bold text-[#091e3a]">
                          {u.fullName}
                        </div>
                        <div className="text-[11px] text-[#5c708a]">
                          {u.email}
                        </div>
                      </td>
                      <td className="py-2 pr-3">{u.department}</td>
                      <td className="py-2 pr-3 font-mono-tech font-bold">
                        {u.role}
                      </td>
                      <td className="py-2 text-right">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role === "participant" ? "student" : u.role}
                          disabled={busy}
                          onChange={(e) =>
                            adminAction(
                              {
                                action: "updateUserRole",
                                userId: u.id,
                                role: e.target.value,
                              },
                              `Updated ${u.email} to ${e.target.value}.`
                            )
                          }
                          className="rounded border border-[#b6c6de] bg-white px-2 py-1 text-xs font-semibold"
                        >
                          <option value="student">student</option>
                          <option value="faculty">faculty</option>
                          <option value="judge">judge</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-[#091e3a]">
              Recent Admin &amp; Moderation Audit Logs
            </h3>
            <div className="mt-3 space-y-2">
              {data.auditLogs.length === 0 ? (
                <p className="text-xs text-[#5c708a]">No audit events yet.</p>
              ) : (
                data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#eef3f9] bg-[#f8fafd] px-3 py-2 text-xs"
                  >
                    <span>
                      <strong className="text-[#091e3a]">{log.action}</strong>:{" "}
                      {log.summary}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#5c708a]">
                      {log.createdAt.slice(0, 19).replace("T", " ")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: EVENT CONFIG */}
      {tab === "config" && (
        <form
          onSubmit={saveEventConfig}
          className="space-y-6 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d7e1ef] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#091e3a]">
                Event Identity, Deadlines & Confirmations
              </h2>
              <p className="text-xs text-[#5c708a]">
                Toggle confirmation flags only when official CIT dates, venue
                blocks, and organizer contacts are verified.
              </p>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
            >
              <Save className="h-4 w-4" />
              Save Config
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#091e3a]">
              Event Name
              <input
                value={cfg.eventName}
                onChange={(e) => setCfg({ ...cfg, eventName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#091e3a]">
              Edition Label
              <input
                value={cfg.editionLabel}
                onChange={(e) =>
                  setCfg({ ...cfg, editionLabel: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#091e3a] sm:col-span-2">
              Hero Tagline
              <input
                value={cfg.tagline}
                onChange={(e) => setCfg({ ...cfg, tagline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-[#091e3a]">
              Participation Format
              <input
                value={cfg.formatLabel}
                onChange={(e) =>
                  setCfg({ ...cfg, formatLabel: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#091e3a]">
                Min Team Size
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={cfg.minTeamSize}
                  onChange={(e) =>
                    setCfg({ ...cfg, minTeamSize: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-[#091e3a]">
                Max Team Size
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={cfg.maxTeamSize}
                  onChange={(e) =>
                    setCfg({ ...cfg, maxTeamSize: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>

          {/* Dates & Countdown Activation */}
          <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
            <label className="flex items-center gap-2 text-sm font-bold text-[#091e3a]">
              <input
                type="checkbox"
                checked={cfg.datesConfirmed}
                onChange={(e) =>
                  setCfg({ ...cfg, datesConfirmed: e.target.checked })
                }
                className="h-4 w-4 accent-[#1246b5]"
              />
              Confirm Dates & Activate Live Home Countdown
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-semibold text-[#3e526b]">
                Registration Open (ISO)
                <input
                  type="datetime-local"
                  value={cfg.registrationOpenAt.slice(0, 16)}
                  onChange={(e) =>
                    setCfg({ ...cfg, registrationOpenAt: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#3e526b]">
                Registration Cutoff
                <input
                  type="datetime-local"
                  value={cfg.registrationCloseAt.slice(0, 16)}
                  onChange={(e) =>
                    setCfg({ ...cfg, registrationCloseAt: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#3e526b]">
                Submission Deadline
                <input
                  type="datetime-local"
                  value={cfg.submissionDeadlineAt.slice(0, 16)}
                  onChange={(e) =>
                    setCfg({ ...cfg, submissionDeadlineAt: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-2 text-xs"
                />
              </label>
              <label className="text-xs font-semibold text-[#3e526b]">
                Finale Date
                <input
                  type="datetime-local"
                  value={cfg.finaleDateAt.slice(0, 16)}
                  onChange={(e) =>
                    setCfg({ ...cfg, finaleDateAt: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-2 text-xs"
                />
              </label>
            </div>
          </div>

          {/* Venue & Contacts */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#091e3a]">
                <input
                  type="checkbox"
                  checked={cfg.venueConfirmed}
                  onChange={(e) =>
                    setCfg({ ...cfg, venueConfirmed: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1246b5]"
                />
                Venue Confirmed
              </label>
              <input
                value={cfg.venueName}
                onChange={(e) => setCfg({ ...cfg, venueName: e.target.value })}
                className="mt-2 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#091e3a]">
                <input
                  type="checkbox"
                  checked={cfg.organizerContactConfirmed}
                  onChange={(e) =>
                    setCfg({
                      ...cfg,
                      organizerContactConfirmed: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#1246b5]"
                />
                Organizer Desk Contact Confirmed
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  placeholder="Coordinator email"
                  value={cfg.organizerContactEmail}
                  onChange={(e) =>
                    setCfg({ ...cfg, organizerContactEmail: e.target.value })
                  }
                  className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  placeholder="Coordinator phone"
                  value={cfg.organizerContactPhone}
                  onChange={(e) =>
                    setCfg({ ...cfg, organizerContactPhone: e.target.value })
                  }
                  className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#091e3a]">
                Sponsors & Industry Partners
              </div>
              <button
                type="button"
                onClick={() =>
                  setCfg({
                    ...cfg,
                    sponsors: [
                      ...cfg.sponsors,
                      {
                        name: "Partner Name",
                        tier: "Track Sponsor",
                        status: "Proposed",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#1246b5]/30 bg-white px-2.5 py-1 text-xs font-bold text-[#1246b5]"
              >
                <Plus className="h-3 w-3" />
                Add Sponsor Slot
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {cfg.sponsors.map((sp, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input
                    value={sp.name}
                    placeholder="Sponsor Name"
                    onChange={(e) => {
                      const next = [...cfg.sponsors];
                      next[idx] = { ...sp, name: e.target.value };
                      setCfg({ ...cfg, sponsors: next });
                    }}
                    className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs sm:col-span-5"
                  />
                  <input
                    value={sp.tier}
                    placeholder="Tier (e.g. Title / Track)"
                    onChange={(e) => {
                      const next = [...cfg.sponsors];
                      next[idx] = { ...sp, tier: e.target.value };
                      setCfg({ ...cfg, sponsors: next });
                    }}
                    className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs sm:col-span-4"
                  />
                  <select
                    value={sp.status}
                    onChange={(e) => {
                      const next = [...cfg.sponsors];
                      next[idx] = {
                        ...sp,
                        status: e.target.value as "Proposed" | "Confirmed",
                      };
                      setCfg({ ...cfg, sponsors: next });
                    }}
                    className="rounded-lg border border-[#b6c6de] bg-white px-2 py-1.5 text-xs sm:col-span-2"
                  >
                    <option value="Proposed">Proposed</option>
                    <option value="Confirmed">Confirmed</option>
                  </select>
                  <button
                    type="button"
                    aria-label="Remove sponsor"
                    onClick={() =>
                      setCfg({
                        ...cfg,
                        sponsors: cfg.sponsors.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-red-200 bg-white px-2 py-1.5 text-xs font-bold text-red-700 sm:col-span-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#091e3a]">
              Participation Rules
              <textarea
                rows={5}
                value={cfg.rulesText}
                onChange={(e) => setCfg({ ...cfg, rulesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-[#091e3a]">
              Code of Conduct
              <textarea
                rows={5}
                value={cfg.codeOfConductText}
                onChange={(e) =>
                  setCfg({ ...cfg, codeOfConductText: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
            </label>
          </div>
        </form>
      )}

      {/* TAB 2: PRIZES & TIMELINE */}
      {tab === "prizes_timeline" && (
        <div className="space-y-6 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d7e1ef] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#091e3a]">
                Configurable Prizes & Timeline Stages
              </h2>
              <p className="text-xs text-[#5c708a]">
                Unconfirmed prizes remain labeled <strong>Proposed</strong>{" "}
                across the platform until confirmed.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void saveEventConfig()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Save className="h-4 w-4" />
              Save Prizes & Timeline
            </button>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-[#091e3a]">
            <input
              type="checkbox"
              checked={cfg.prizesConfirmed}
              onChange={(e) =>
                setCfg({ ...cfg, prizesConfirmed: e.target.checked })
              }
              className="h-4 w-4 accent-[#1246b5]"
            />
            Confirm Monetary Prize Amounts (Switches &ldquo;Proposed&rdquo; to
            &ldquo;Confirmed&rdquo;)
          </label>

          <div className="grid gap-4 lg:grid-cols-3">
            {prizes.map((p, idx) => (
              <div
                key={p.rank}
                className="space-y-2.5 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                    Rank #{p.rank}
                  </span>
                  <Award className="h-4 w-4 text-amber-600" />
                </div>
                <input
                  value={p.place}
                  onChange={(e) => {
                    const next = [...prizes];
                    next[idx] = { ...p, place: e.target.value };
                    setPrizes(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5 text-xs font-bold"
                />
                <input
                  value={p.amount}
                  onChange={(e) => {
                    const next = [...prizes];
                    next[idx] = { ...p, amount: e.target.value };
                    setPrizes(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5 font-mono-tech text-sm font-bold text-[#1246b5]"
                />
                <textarea
                  rows={3}
                  value={p.benefits.join("\n")}
                  onChange={(e) => {
                    const next = [...prizes];
                    next[idx] = {
                      ...p,
                      benefits: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setPrizes(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <h3 className="pt-2 font-display text-lg font-bold text-[#091e3a]">
            6-Stage Timeline Editor
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {timeline.map((t, idx) => (
              <div
                key={t.id}
                className="space-y-2 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                    Phase 0{t.step}
                  </span>
                  <select
                    value={t.status}
                    onChange={(e) => {
                      const next = [...timeline];
                      next[idx] = {
                        ...t,
                        status: e.target.value as TimelinePhase["status"],
                      };
                      setTimeline(next);
                    }}
                    className="rounded-md border border-[#b6c6de] bg-white px-2 py-1 text-xs font-semibold"
                  >
                    <option value="active">Active</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                    <option value="tba">TBA / Proposed</option>
                  </select>
                </div>
                <input
                  value={t.title}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...t, title: e.target.value };
                    setTimeline(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5 text-xs font-bold"
                />
                <input
                  value={t.dateLabel}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...t, dateLabel: e.target.value };
                    setTimeline(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5 text-xs"
                />
                <textarea
                  rows={2}
                  value={t.description}
                  onChange={(e) => {
                    const next = [...timeline];
                    next[idx] = { ...t, description: e.target.value };
                    setTimeline(next);
                  }}
                  className="w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CHALLENGES */}
      {tab === "challenges" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#091e3a]">
                Problem Statements ({data.challenges.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingChallengeId("");
                  setChCode("");
                  setChTitle("");
                  setChSummary("");
                  setChStatement("");
                  setChReqs("");
                  setChDeliverables("");
                  setChCriteria("");
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#e8f0fe] px-3 py-1.5 text-xs font-bold text-[#1246b5]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Track
              </button>
            </div>
            {data.challenges.map((ch) => (
              <div
                key={ch.id}
                className="rounded-xl border border-[#d7e1ef] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                    {ch.code}
                  </span>
                  <StatusBadge variant={ch.isSample ? "proposed" : "confirmed"}>
                    {ch.isSample ? "Sample" : "Confirmed"}
                  </StatusBadge>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#091e3a]">
                  {ch.title}
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => loadChallengeIntoEditor(ch)}
                    className="rounded-lg border border-[#b6c6de] px-3 py-1 text-xs font-semibold text-[#091e3a] hover:bg-[#f1f5fb]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void adminAction(
                        { action: "deleteChallenge", id: ch.id },
                        "Challenge deleted."
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await adminAction(
                {
                  action: "upsertChallenge",
                  id: editingChallengeId || undefined,
                  code: chCode,
                  theme: chTheme,
                  title: chTitle,
                  summary: chSummary,
                  problemStatement: chStatement,
                  requirements: chReqs
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  deliverables: chDeliverables
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  evaluationCriteria: chCriteria
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  difficulty: chDifficulty,
                  isSample: chIsSample,
                  isActive: true,
                },
                editingChallengeId
                  ? "Challenge updated!"
                  : "New challenge added!"
              );
              if (ok && !editingChallengeId) {
                setChCode("");
                setChTitle("");
                setChSummary("");
                setChStatement("");
              }
            }}
            className="space-y-4 rounded-2xl border border-[#d7e1ef] bg-white p-6 lg:col-span-7"
          >
            <h3 className="font-display text-lg font-bold text-[#091e3a]">
              {editingChallengeId
                ? "Edit Problem Statement"
                : "Create Problem Statement"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Code (e.g. MEG-AI-06)"
                value={chCode}
                onChange={(e) => setChCode(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 font-mono-tech text-xs"
              />
              <input
                required
                placeholder="Theme"
                value={chTheme}
                onChange={(e) => setChTheme(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Challenge Title"
                value={chTitle}
                onChange={(e) => setChTitle(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs sm:col-span-2"
              />
              <select
                value={chDifficulty}
                onChange={(e) =>
                  setChDifficulty(e.target.value as typeof chDifficulty)
                }
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              >
                <option value="Beginner-Friendly">Beginner-Friendly</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All Levels">All Levels</option>
              </select>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#091e3a]">
                <input
                  type="checkbox"
                  checked={chIsSample}
                  onChange={(e) => setChIsSample(e.target.checked)}
                />
                Mark as Sample / Proposed
              </label>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Short summary..."
              value={chSummary}
              onChange={(e) => setChSummary(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={3}
              placeholder="Full problem statement..."
              value={chStatement}
              onChange={(e) => setChStatement(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <textarea
                required
                rows={3}
                placeholder="Requirements (one per line)"
                value={chReqs}
                onChange={(e) => setChReqs(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Deliverables (one per line)"
                value={chDeliverables}
                onChange={(e) => setChDeliverables(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Criteria (one per line)"
                value={chCriteria}
                onChange={(e) => setChCriteria(e.target.value)}
                className="rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
            >
              {editingChallengeId ? "Update Challenge" : "Create Challenge"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: ANNOUNCEMENTS */}
      {tab === "announcements" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await adminAction(
                {
                  action: "createAnnouncement",
                  title: annTitle,
                  body: annBody,
                  category: annCat,
                  isPinned: annPinned,
                },
                "Announcement published to Participant Dashboards!"
              );
              if (ok) {
                setAnnTitle("");
                setAnnBody("");
              }
            }}
            className="space-y-4 rounded-2xl border border-[#d7e1ef] bg-white p-6 lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              Broadcast Announcement
            </h2>
            <input
              required
              placeholder="Announcement headline"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
            <select
              value={annCat}
              onChange={(e) => setAnnCat(e.target.value as typeof annCat)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            >
              <option value="Schedule">Schedule</option>
              <option value="Rules">Rules</option>
              <option value="Judging">Judging</option>
              <option value="General">General</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="Announcement details..."
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[#091e3a]">
              <input
                type="checkbox"
                checked={annPinned}
                onChange={(e) => setAnnPinned(e.target.checked)}
              />
              Pin announcement at top
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#1246b5] py-2.5 text-sm font-bold text-white"
            >
              Publish Announcement
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {data.announcements.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#d7e1ef] bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1246b5]">
                      {a.category}
                    </span>
                    {a.isPinned && (
                      <StatusBadge variant="proposed">Pinned</StatusBadge>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#091e3a]">
                    {a.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#3e526b]">
                    {a.body}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void adminAction(
                      { action: "deleteAnnouncement", id: a.id },
                      "Announcement removed."
                    )
                  }
                  aria-label="Delete announcement"
                  className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PARTICIPANTS & TEAMS */}
      {tab === "participants_teams" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#091e3a]">
                Teams & Shortlisting ({data.teams.length})
              </h2>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#d7e1ef] bg-[#f8fafd] uppercase text-[#5c708a]">
                  <tr>
                    <th className="px-4 py-3">Team</th>
                    <th className="px-4 py-3">Invite</th>
                    <th className="px-4 py-3">Members</th>
                    <th className="px-4 py-3">Track</th>
                    <th className="px-4 py-3">Submission</th>
                    <th className="px-4 py-3">Shortlist Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d7e1ef]">
                  {data.teams.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-bold text-[#091e3a]">
                        {t.name}
                      </td>
                      <td className="px-4 py-3 font-mono-tech">{t.inviteCode}</td>
                      <td className="px-4 py-3">
                        {t.members.map((m) => m.fullName).join(", ")}
                      </td>
                      <td className="px-4 py-3">
                        {t.challenge?.code ?? "Unselected"}
                      </td>
                      <td className="px-4 py-3 uppercase font-semibold">
                        {t.submissionStatus}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={t.shortlistStatus}
                          onChange={(e) =>
                            void adminAction(
                              {
                                action: "updateTeamShortlist",
                                teamId: t.id,
                                shortlistStatus: e.target.value,
                              },
                              `Updated ${t.name} status.`
                            )
                          }
                          className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="registered">Registered</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="finalist">Finalist</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#091e3a]">
                Registered Users ({filteredUsers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter participants..."
                  className="rounded-lg border border-[#b6c6de] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={exportParticipantsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#091e3a] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#d7e1ef] bg-[#f8fafd] uppercase text-[#5c708a]">
                  <tr>
                    <th className="px-4 py-3">Reg ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">College & Dept</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d7e1ef]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-mono-tech font-bold">
                        {u.registrationCode}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#091e3a]">
                        {u.fullName}
                      </td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3 uppercase font-bold text-[#1246b5]">
                        {u.role}
                      </td>
                      <td className="px-4 py-3">
                        {u.college} · {u.department} ({u.yearOfStudy})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SUBMISSIONS & JUDGING */}
      {tab === "judging" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="font-display text-xl font-bold text-[#091e3a]">
              Project Submissions & Judge Assignments (
              {data.submissions.length})
            </h2>
            {data.submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-2xl border border-[#d7e1ef] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                        {sub.challengeCode}
                      </span>
                      <StatusBadge
                        variant={
                          sub.status === "submitted" ? "confirmed" : "proposed"
                        }
                      >
                        {sub.status}
                      </StatusBadge>
                      {sub.averageScore !== null && (
                        <span className="font-mono-tech rounded bg-[#091e3a] px-2 py-0.5 text-xs font-bold text-amber-300">
                          Avg: {sub.averageScore}/100
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#091e3a]">
                      {sub.title}
                    </h3>
                    <p className="text-xs text-[#5c708a]">
                      Team: <strong>{sub.teamName}</strong> · Reviews:{" "}
                      {sub.finalEvaluationsCount} final /{" "}
                      {sub.evaluationsCount} total
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sub.repoUrl && (
                      <a
                        href={sub.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] px-2.5 py-1 text-xs font-semibold"
                      >
                        Repo <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {sub.presentationFile && (
                      <a
                        href={`/api/uploads/${sub.presentationFile.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] px-2.5 py-1 text-xs font-semibold text-[#1246b5]"
                      >
                        Deck <Download className="h-3 w-3" />
                      </a>
                    )}
                    {sub.status === "submitted" && (
                      <button
                        type="button"
                        onClick={() =>
                          void adminAction(
                            { action: "reopenSubmission", submissionId: sub.id },
                            "Submission reopened as draft."
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900"
                      >
                        <Unlock className="h-3 w-3" />
                        Reopen
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-[#d7e1ef] pt-3">
                  <div className="text-xs font-bold text-[#3e526b]">
                    Assign Judges:
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {data.judges.map((j) => {
                      const assigned = sub.assignedJudgeIds.includes(j.id);
                      return (
                        <label
                          key={j.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-medium text-[#091e3a]"
                        >
                          <input
                            type="checkbox"
                            checked={assigned}
                            onChange={(e) =>
                              void adminAction(
                                {
                                  action: "assignJudge",
                                  judgeUserId: j.id,
                                  submissionId: sub.id,
                                  assigned: e.target.checked,
                                },
                                e.target.checked
                                  ? `Assigned ${j.fullName}`
                                  : `Unassigned ${j.fullName}`
                              )
                            }
                          />
                          <span>{j.fullName}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await adminAction(
                {
                  action: "createJudge",
                  fullName: judgeName,
                  email: judgeEmail,
                  department: judgeDept,
                  password: judgePass,
                },
                "Judge account provisioned!"
              );
              if (ok) {
                setJudgeName("");
                setJudgeEmail("");
                setJudgePass("");
              }
            }}
            className="h-fit space-y-3 rounded-2xl border border-[#d7e1ef] bg-white p-6 lg:col-span-4"
          >
            <h3 className="font-display text-lg font-bold text-[#091e3a]">
              Add Judge Account
            </h3>
            <input
              required
              placeholder="Judge Full Name"
              value={judgeName}
              onChange={(e) => setJudgeName(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <input
              required
              type="email"
              placeholder="judge@domain.edu"
              value={judgeEmail}
              onChange={(e) => setJudgeEmail(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Department / Industry Org"
              value={judgeDept}
              onChange={(e) => setJudgeDept(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <input
              required
              minLength={8}
              type="password"
              placeholder="Initial Password (min 8 chars)"
              value={judgePass}
              onChange={(e) => setJudgePass(e.target.value)}
              className="w-full rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#091e3a] py-2.5 text-xs font-bold text-white"
            >
              Provision Judge Account
            </button>
          </form>
        </div>
      )}

      {/* TAB 7: RESULTS PUBLICATION */}
      {tab === "results" && (
        <div className="space-y-6 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d7e1ef] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#091e3a]">
                Results Compilation & Live Publication
              </h2>
              <p className="text-xs text-[#5c708a]">
                Compile final rankings from judge rubric scores and control
                public visibility on the Results showcase.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={autoRankFromScores}
                className="rounded-xl border border-[#1246b5] bg-[#e8f0fe] px-4 py-2 text-xs font-bold text-[#1246b5]"
              >
                Compute Rankings From Judge Scores
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void adminAction(
                    {
                      action: "publishResults",
                      entries: resultRows,
                      publishLive,
                    },
                    publishLive
                      ? "Official results published live to /results!"
                      : "Official results saved (currently hidden)."
                  )
                }
                className="rounded-xl bg-[#1246b5] px-5 py-2 text-xs font-bold text-white"
              >
                Save & Apply Publication Status
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
            <label className="flex items-center gap-2 text-sm font-bold text-[#091e3a]">
              <input
                type="checkbox"
                checked={publishLive}
                onChange={(e) => setPublishLive(e.target.checked)}
                className="h-4 w-4 accent-[#1246b5]"
              />
              Publish Official Results Live on /results
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#3e526b]">
              <input
                type="checkbox"
                checked={cfg.showDemoShowcase}
                onChange={(e) => {
                  const nextVal = e.target.checked;
                  setCfg({ ...cfg, showDemoShowcase: nextVal });
                }}
                className="h-4 w-4 accent-[#1246b5]"
              />
              Show Illustrative Demo Showcase While Unpublished (save in Event
              Config)
            </label>
          </div>

          <div className="space-y-4">
            {resultRows.map((row, idx) => (
              <div
                key={`${row.rank}-${idx}`}
                className="grid gap-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4 sm:grid-cols-12"
              >
                <label className="text-xs font-semibold sm:col-span-1">
                  Rank
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={row.rank}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = { ...row, rank: Number(e.target.value) };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2 py-1.5 font-mono-tech text-xs"
                  />
                </label>
                <label className="text-xs font-semibold sm:col-span-2">
                  Award Title
                  <input
                    value={row.awardTitle}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = { ...row, awardTitle: e.target.value };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold sm:col-span-3">
                  Team Name
                  <input
                    value={row.teamName}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = { ...row, teamName: e.target.value };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold sm:col-span-4">
                  Project Title
                  <input
                    value={row.projectTitle}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = { ...row, projectTitle: e.target.value };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold sm:col-span-2">
                  Score (/100)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={row.finalScore}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = {
                        ...row,
                        finalScore: Number(e.target.value),
                      };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2 py-1.5 font-mono-tech text-xs font-bold"
                  />
                </label>
                <label className="text-xs font-semibold sm:col-span-12">
                  Showcase Summary
                  <input
                    value={row.summary}
                    onChange={(e) => {
                      const next = [...resultRows];
                      next[idx] = { ...row, summary: e.target.value };
                      setResultRows(next);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
