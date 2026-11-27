"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Crown,
  Edit3,
  ExternalLink,
  FileText,
  Printer,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { CountdownTimer } from "./countdown-timer";
import { StatusBadge } from "./status-badge";
import type { AuthUser } from "@/lib/auth";
import type { ParsedChallenge, ParsedEventConfig } from "@/lib/server-data";

interface TeamMemberView {
  id: string;
  fullName: string;
  email: string;
  college: string;
  department: string;
  yearOfStudy: string;
  registrationCode: string;
  joinedAt: string;
}

interface DashboardProps {
  initialData: {
    user: AuthUser;
    config: ParsedEventConfig;
    challenges: ParsedChallenge[];
    announcements: {
      id: string;
      title: string;
      body: string;
      category: string;
      isPinned: boolean;
      createdAt: string;
    }[];
    team: {
      id: string;
      name: string;
      inviteCode: string;
      leaderUserId: string;
      challengeId: string | null;
      shortlistStatus: string;
      isDemo: boolean;
      members: TeamMemberView[];
      selectedChallenge: ParsedChallenge | null;
    } | null;
    submission: {
      id: string;
      title: string;
      status: string;
      repoUrl: string;
      demoUrl: string;
      updatedAt: string;
      submittedAt: string | null;
      presentationFile: {
        id: string;
        filename: string;
        byteSize: number;
      } | null;
    } | null;
  };
  initialJoinCode?: string;
  initialChallengeId?: string;
}

export function ParticipantDashboard({
  initialData,
  initialJoinCode = "",
  initialChallengeId = "",
}: DashboardProps) {
  const router = useRouter();
  const { user, config, challenges, announcements, team, submission } =
    initialData;

  const [teamName, setTeamName] = useState("");
  const [selectedChallengeOnCreate, setSelectedChallengeOnCreate] = useState(
    initialChallengeId || challenges[0]?.id || ""
  );
  const [inviteCodeInput, setInviteCodeInput] = useState(
    initialJoinCode.toUpperCase()
  );
  const [newLeaderId, setNewLeaderId] = useState(
    team?.members.find((m) => m.id !== team.leaderUserId)?.id ?? ""
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);

  // Profile editing modal/inline state
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [college, setCollege] = useState(user.college);
  const [department, setDepartment] = useState(user.department);
  const [yearOfStudy, setYearOfStudy] = useState(user.yearOfStudy);
  const [phone, setPhone] = useState(user.phone);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const isLeader = team ? team.leaderUserId === user.id : false;
  const memberCount = team?.members.length ?? 0;
  const teamSizeValid =
    memberCount >= config.minTeamSize && memberCount <= config.maxTeamSize;

  async function callTeamApi(body: Record<string, unknown>, okMessage: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Action failed.");
        return;
      }
      setToast(okMessage);
      router.refresh();
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          college,
          department,
          yearOfStudy,
          phone,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Unable to update profile.");
        return;
      }
      setEditingProfile(false);
      setToast("Student profile updated.");
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setToast("Copy manually from the invite box.");
    }
  }

  const checklistSteps = [
    { label: "Registered & Confirmed", done: true },
    {
      label: `Team Formed (${config.minTeamSize}–${config.maxTeamSize} members)`,
      done: Boolean(team && teamSizeValid),
    },
    { label: "Challenge Selected", done: Boolean(team?.challengeId) },
    {
      label: "Draft or Deck Saved",
      done: Boolean(submission),
    },
    {
      label: "Final Submission Locked",
      done: submission?.status === "submitted",
    },
  ];

  const countdownTarget =
    config.submissionDeadlineAt ||
    config.registrationCloseAt ||
    config.finaleDateAt;

  return (
    <div className="space-y-8">
      {/* Feedback banners */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast("")}
            className="text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Submission Progress Stepper */}
      <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#091e3a]">
            Hackathon Progress Tracker
          </h2>
          <span className="font-mono-tech text-xs font-semibold text-[#1246b5]">
            {checklistSteps.filter((s) => s.done).length} /{" "}
            {checklistSteps.length} Milestones Complete
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {checklistSteps.map((step, idx) => (
            <div
              key={step.label}
              className={`rounded-xl border p-3 ${
                step.done
                  ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                  : "border-[#d7e1ef] bg-[#f8fafd] text-[#5c708a]"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-mono-tech">0{idx + 1}</span>
                {step.done && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                )}
              </div>
              <div className="mt-1.5 text-xs font-semibold leading-snug">
                {step.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Registration Status & Student Profile */}
          <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-[#091e3a]">
                    Registration Confirmation
                  </h2>
                  <StatusBadge variant="confirmed">Confirmed</StatusBadge>
                </div>
                <p className="mt-1 text-xs text-[#5c708a]">
                  Participant ID:{" "}
                  <span className="font-mono-tech font-bold text-[#091e3a]">
                    {user.registrationCode}
                  </span>
                </p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7e1ef] px-3 py-1.5 text-xs font-semibold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1246b5]/30 bg-[#e8f0fe] px-3 py-1.5 text-xs font-semibold text-[#1246b5]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {editingProfile ? "Cancel" : "Edit Details"}
                </button>
              </div>
            </div>

            {!editingProfile ? (
              <dl className="mt-5 grid gap-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#5c708a]">Full Name</dt>
                  <dd className="font-semibold text-[#091e3a]">
                    {user.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5c708a]">Email</dt>
                  <dd className="font-semibold text-[#091e3a]">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5c708a]">Institution</dt>
                  <dd className="font-semibold text-[#091e3a]">
                    {user.college}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5c708a]">Department & Year</dt>
                  <dd className="font-semibold text-[#091e3a]">
                    {user.department} · {user.yearOfStudy}
                  </dd>
                </div>
              </dl>
            ) : (
              <form
                onSubmit={handleProfileSave}
                className="mt-4 grid gap-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4 sm:grid-cols-2"
              >
                <label className="text-xs font-semibold text-[#091e3a]">
                  Full Name
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-[#091e3a]">
                  College
                  <input
                    required
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-[#091e3a]">
                  Department
                  <input
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-[#091e3a]">
                  Year of Study
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-[#091e3a] sm:col-span-2">
                  Phone
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-[#1246b5] px-4 py-2 text-xs font-bold text-white"
                  >
                    {busy ? "Saving..." : "Save Profile Changes"}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Team Management */}
          <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
                <Users className="h-5 w-5 text-[#1246b5]" />
                Team Management
              </h2>
              <span className="font-mono-tech text-xs font-semibold text-[#5c708a]">
                Allowed Size: {config.minTeamSize}–{config.maxTeamSize} Members
              </span>
            </div>

            {!team ? (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {/* Create Team */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void callTeamApi(
                      {
                        action: "create",
                        name: teamName,
                        challengeId: selectedChallengeOnCreate || null,
                      },
                      "Team created! Share your invite code with teammates."
                    );
                  }}
                  className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-5"
                >
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#091e3a]">
                    <UserPlus className="h-4 w-4 text-[#1246b5]" />
                    Create a New Team
                  </h3>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    You will become Team Leader and receive an 8-character
                    invite code.
                  </p>
                  <div className="mt-4 space-y-3">
                    <label className="block text-xs font-semibold text-[#091e3a]">
                      Team Name *
                      <input
                        required
                        minLength={2}
                        maxLength={60}
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g., CIT CircuitBreakers"
                        className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs font-semibold text-[#091e3a]">
                      Initial Problem Statement
                      <select
                        value={selectedChallengeOnCreate}
                        onChange={(e) =>
                          setSelectedChallengeOnCreate(e.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Select later</option>
                        {challenges.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            {ch.code} — {ch.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full rounded-xl bg-[#1246b5] py-2.5 text-sm font-bold text-white hover:bg-[#0e3894] disabled:opacity-50"
                    >
                      {busy ? "Creating..." : "Create Team"}
                    </button>
                  </div>
                </form>

                {/* Join via Code */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void callTeamApi(
                      { action: "join", inviteCode: inviteCodeInput },
                      "Joined team successfully!"
                    );
                  }}
                  className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-5"
                >
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#091e3a]">
                    <ShieldCheck className="h-4 w-4 text-[#1246b5]" />
                    Join via Invitation Code
                  </h3>
                  <p className="mt-1 text-xs text-[#3e526b]">
                    Enter the 8-character invite code shared by your Team
                    Leader.
                  </p>
                  <div className="mt-4 space-y-3">
                    <label className="block text-xs font-semibold text-[#091e3a]">
                      Invitation Code *
                      <input
                        required
                        minLength={6}
                        maxLength={16}
                        value={inviteCodeInput}
                        onChange={(e) =>
                          setInviteCodeInput(e.target.value.toUpperCase())
                        }
                        placeholder="e.g., CITDEMO8"
                        className="mt-1 w-full rounded-lg border border-[#b6c6de] bg-white px-3 py-2 font-mono-tech text-sm uppercase tracking-wider"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full rounded-xl border border-[#1246b5] bg-white py-2.5 text-sm font-bold text-[#1246b5] hover:bg-[#e8f0fe] disabled:opacity-50"
                    >
                      {busy ? "Joining..." : "Join Team"}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-extrabold text-[#091e3a]">
                        {team.name}
                      </h3>
                      <StatusBadge
                        variant={
                          team.shortlistStatus === "finalist" ||
                          team.shortlistStatus === "shortlisted"
                            ? "confirmed"
                            : "neutral"
                        }
                      >
                        {team.shortlistStatus}
                      </StatusBadge>
                      {team.isDemo && (
                        <StatusBadge variant="demo">Demo Team</StatusBadge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#5c708a]">
                      Members:{" "}
                      <strong>
                        {memberCount} / {config.maxTeamSize}
                      </strong>{" "}
                      {!teamSizeValid && (
                        <span className="font-bold text-amber-700">
                          (Needs at least {config.minTeamSize} members before
                          final submission)
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Invite Code Copy */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded-lg border border-[#b6c6de] bg-white px-3 py-1.5">
                      <span className="text-[10px] font-bold uppercase text-[#5c708a]">
                        Invite Code:{" "}
                      </span>
                      <span className="font-mono-tech text-sm font-bold text-[#1246b5]">
                        {team.inviteCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyText(team.inviteCode)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#091e3a] px-3 py-2 text-xs font-bold text-white hover:bg-[#13315c]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? "Copied!" : "Copy Code"}
                    </button>
                  </div>
                </div>

                {/* Members Roster */}
                <div className="space-y-2">
                  {team.members.map((m) => {
                    const memberIsLeader = m.id === team.leaderUserId;
                    return (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d7e1ef] px-4 py-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#091e3a]">
                              {m.fullName}
                            </span>
                            {memberIsLeader && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                <Crown className="h-3 w-3" />
                                Team Leader
                              </span>
                            )}
                            {m.id === user.id && (
                              <span className="text-xs font-semibold text-[#1246b5]">
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#5c708a]">
                            {m.department} · {m.yearOfStudy} ·{" "}
                            <span className="font-mono-tech">
                              {m.registrationCode}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Leader Assignment & Leave Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d7e1ef] pt-4">
                  {isLeader && team.members.length > 1 ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newLeaderId) return;
                        void callTeamApi(
                          {
                            action: "assignLeader",
                            newLeaderUserId: newLeaderId,
                          },
                          "Team Leader reassigned."
                        );
                      }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <label className="text-xs font-semibold text-[#3e526b]">
                        Transfer leadership:
                        <select
                          value={newLeaderId}
                          onChange={(e) => setNewLeaderId(e.target.value)}
                          className="ml-2 rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {team.members
                            .filter((m) => m.id !== team.leaderUserId)
                            .map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.fullName}
                              </option>
                            ))}
                        </select>
                      </label>
                      <button
                        type="submit"
                        disabled={busy || !newLeaderId}
                        className="rounded-lg border border-[#1246b5]/30 bg-[#e8f0fe] px-3 py-1.5 text-xs font-bold text-[#1246b5]"
                      >
                        Assign Leader
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs text-[#5c708a]">
                      Invite link:{" "}
                      <span className="font-mono-tech">
                        /dashboard?join={team.inviteCode}
                      </span>
                    </span>
                  )}

                  {submission?.status !== "submitted" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void callTeamApi(
                          { action: "leave" },
                          "You left the team."
                        )
                      }
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Leave Team
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Selected Challenge & Project Submission Card */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="flex flex-col justify-between rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
                  <FileText className="h-5 w-5 text-[#1246b5]" />
                  Selected Challenge
                </h2>
                {team?.selectedChallenge ? (
                  <div className="mt-3 space-y-2">
                    <span className="font-mono-tech inline-block rounded bg-[#e8f0fe] px-2 py-0.5 text-xs font-bold text-[#1246b5]">
                      {team.selectedChallenge.code}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#091e3a]">
                      {team.selectedChallenge.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#3e526b]">
                      {team.selectedChallenge.summary}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#5c708a]">
                    {team
                      ? "No problem statement selected yet."
                      : "Create or join a team to lock a problem statement."}
                  </p>
                )}
              </div>
              <div className="mt-5 pt-3">
                <Link
                  href="/challenges"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1246b5] hover:underline"
                >
                  {team?.selectedChallenge
                    ? "View requirements or switch challenge"
                    : "Browse Challenges"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            <section className="flex flex-col justify-between rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
                    <Code2 className="h-5 w-5 text-[#1246b5]" />
                    Project Submission
                  </h2>
                  <StatusBadge
                    variant={
                      submission?.status === "submitted"
                        ? "confirmed"
                        : submission
                          ? "proposed"
                          : "tba"
                    }
                  >
                    {submission?.status === "submitted"
                      ? "Submitted"
                      : submission
                        ? "Draft Saved"
                        : "Not Started"}
                  </StatusBadge>
                </div>

                {submission ? (
                  <div className="mt-3 space-y-2 text-xs text-[#3e526b]">
                    <div className="text-sm font-bold text-[#091e3a]">
                      {submission.title}
                    </div>
                    {submission.repoUrl && (
                      <a
                        href={submission.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#1246b5] hover:underline"
                      >
                        Repository Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {submission.presentationFile && (
                      <div className="text-[#091e3a]">
                        Deck: <strong>{submission.presentationFile.filename}</strong>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#5c708a]">
                    Save drafts iteratively, upload your pitch deck, and finalize
                    before the deadline.
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3">
                <Link
                  href="/submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0e3894]"
                >
                  {submission?.status === "submitted"
                    ? "View Locked Submission"
                    : submission
                      ? "Continue Editing Submission"
                      : "Start Project Submission"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </div>
        </div>

        {/* Right Sidebar: Deadlines & Announcements */}
        <aside className="space-y-6 lg:col-span-4">
          <CountdownTimer
            datesConfirmed={config.datesConfirmed}
            targetIso={countdownTarget}
            targetLabel={
              config.submissionDeadlineAt
                ? "Submission Cutoff"
                : "Next Milestone"
            }
          />

          <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
              <Bell className="h-5 w-5 text-[#1246b5]" />
              Organizer Announcements
            </h2>
            {announcements.length === 0 ? (
              <p className="mt-3 text-sm text-[#5c708a]">
                No announcements posted yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {announcements.map((a) => (
                  <article
                    key={a.id}
                    className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-[#1246b5]">
                        {a.category}
                      </span>
                      {a.isPinned && (
                        <StatusBadge variant="proposed">Pinned</StatusBadge>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[#091e3a]">
                      {a.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#3e526b]">
                      {a.body}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
