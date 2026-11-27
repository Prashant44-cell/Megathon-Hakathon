"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Flag,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";
import type { AuthUser } from "@/lib/auth";

const STATUS_OPTIONS = [
  "Saved",
  "Preparing",
  "Applied",
  "Shortlisted",
  "Participating",
  "Completed",
  "Not Selected",
  "Withdrawn",
];

export function OpportunityDetailClient({
  opp,
  user,
}: {
  opp: ParsedOpportunity;
  user: AuthUser | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(
    opp.userApplication?.status ?? "Saved"
  );
  const [notes, setNotes] = useState(opp.userApplication?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Deadline changed or closed");
  const [reportDetails, setReportDetails] = useState("");

  async function saveTracking(nextStatus: string) {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError("");
    setToast("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId: opp.id,
          status: nextStatus,
          notes,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Unable to update tracker.");
        return;
      }
      setStatus(nextStatus);
      setToast(`Saved to tracker with status: ${nextStatus}`);
      router.refresh();
    } catch {
      setError("Network error while saving.");
    } finally {
      setBusy(false);
    }
  }

  async function submitReport(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "report",
          opportunityId: opp.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      if (!res.ok) {
        setError("Unable to submit report.");
        return;
      }
      setReportOpen(false);
      setReportDetails("");
      setToast("Report submitted to Megathon moderators for review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Details */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech rounded bg-[#e8f0fe] px-2.5 py-0.5 text-xs font-bold text-[#1246b5]">
                {opp.category}
              </span>
              <StatusBadge
                variant={
                  opp.verificationStatus === "verified" ? "confirmed" : "proposed"
                }
              >
                {opp.verificationStatus === "verified"
                  ? "Verified Listing"
                  : opp.verificationStatus}
              </StatusBadge>
              {opp.isCitHosted && (
                <StatusBadge variant="confirmed">CIT Hosted</StatusBadge>
              )}
              {opp.isDemo && (
                <StatusBadge variant="demo">Demo Sample Data</StatusBadge>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#091e3a]">
              {opp.title}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#5c708a]">
              Organized by <strong className="text-[#091e3a]">{opp.organizer}</strong> ·
              Domain: {opp.domain}
            </p>

            {/* Faculty Recommendation Banner if present */}
            {opp.facultyRec && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-900">
                  <GraduationCap className="h-4 w-4" />
                  Recommended by {opp.facultyRec.facultyName}
                </div>
                <p className="mt-1 text-sm font-medium text-[#091e3a]">
                  {opp.facultyRec.note}
                </p>
                {opp.facultyRec.guidance && (
                  <p className="mt-1 text-xs text-[#3e526b]">
                    <strong>Faculty Guidance:</strong> {opp.facultyRec.guidance}
                  </p>
                )}
              </div>
            )}

            <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-[#3e526b]">
              {opp.description}
            </p>

            {/* Match & Eligibility Box */}
            <div className="mt-6 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-[#091e3a]">
                  Eligibility & Profile Fit
                </span>
                <StatusBadge
                  variant={
                    opp.match?.eligibilityStatus === "eligible"
                      ? "confirmed"
                      : opp.match?.eligibilityStatus === "ineligible"
                        ? "proposed"
                        : "tba"
                  }
                >
                  {opp.match?.eligibilityStatus === "eligible"
                    ? "Confirmed Eligible"
                    : opp.match?.eligibilityStatus === "ineligible"
                      ? "Outside Listed Eligibility"
                      : "Verify Eligibility on Source"}
                </StatusBadge>
              </div>
              <p className="mt-2 text-xs text-[#3e526b]">
                {opp.eligibilitySummary}
              </p>
              {opp.match && opp.match.reasons.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {opp.match.reasons.map((r) => (
                    <span
                      key={r}
                      className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Required Skills */}
            {opp.requiredSkills.length > 0 && (
              <div className="mt-5">
                <h2 className="text-xs font-bold uppercase text-[#5c708a]">
                  Required Skills
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {opp.requiredSkills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md border border-[#d7e1ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#091e3a]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step-by-Step Application Guidance Checklist */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
              <ClipboardList className="h-5 w-5 text-[#1246b5]" />
              Application Guidance & Required Documents
            </h2>
            <ol className="mt-4 space-y-2.5">
              {opp.checklist.map((step, i) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3 text-sm text-[#091e3a]"
                >
                  <span className="font-mono-tech flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1246b5] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {opp.requiredDocs.length > 0 && (
              <div className="mt-5 border-t border-[#d7e1ef] pt-4">
                <h3 className="text-xs font-bold uppercase text-[#5c708a]">
                  Required Documents
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {opp.requiredDocs.map((doc) => (
                    <li
                      key={doc}
                      className="rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-semibold text-[#091e3a]"
                    >
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Action Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Official Apply + Facts */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-2 border-b border-[#d7e1ef] pb-2">
                <dt className="text-[#5c708a]">Deadline</dt>
                <dd className="text-right font-mono-tech font-bold text-[#091e3a]">
                  {new Date(opp.registrationDeadlineAt).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  <div className="text-[10px] font-normal text-[#5c708a]">
                    {opp.timezone}
                  </div>
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#d7e1ef] pb-2">
                <dt className="text-[#5c708a]">Mode & Location</dt>
                <dd className="text-right font-semibold text-[#091e3a]">
                  {opp.mode} · {opp.location}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#d7e1ef] pb-2">
                <dt className="text-[#5c708a]">Participation</dt>
                <dd className="text-right font-semibold text-[#091e3a]">
                  {opp.participationFormat}
                  {opp.participationFormat !== "Individual"
                    ? ` (${opp.minTeamSize}–${opp.maxTeamSize})`
                    : ""}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#d7e1ef] pb-2">
                <dt className="text-[#5c708a]">Cost</dt>
                <dd className="text-right font-semibold text-[#091e3a]">
                  {opp.feeAmount}
                </dd>
              </div>
              {opp.rewardSummary && (
                <div className="flex justify-between gap-2 border-b border-[#d7e1ef] pb-2">
                  <dt className="text-[#5c708a]">Rewards / Stipend</dt>
                  <dd className="text-right font-semibold text-[#1246b5]">
                    {opp.rewardSummary}
                  </dd>
                </div>
              )}
              {opp.contactInfo && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5c708a]">Organizer Contact</dt>
                  <dd className="text-right font-medium text-[#091e3a]">
                    {opp.contactInfo}
                  </dd>
                </div>
              )}
            </dl>

            {/* Primary Apply Action */}
            <div className="mt-5 space-y-2.5">
              {opp.isCitHosted ? (
                <Link
                  href="/hosted"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] py-3 text-sm font-bold text-white hover:bg-[#0e3894]"
                >
                  Open CIT-Hosted Event Portal
                </Link>
              ) : (
                <a
                  href={opp.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] py-3 text-sm font-bold text-white hover:bg-[#0e3894]"
                >
                  Apply on Official Website
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              {!opp.isCitHosted && (
                <p className="text-[11px] leading-relaxed text-[#5c708a]">
                  External application: opening the official website does not
                  automatically mark you as applied. Record your status below
                  after applying.
                </p>
              )}
            </div>
          </div>

          {/* Save & Manual Application Tracker */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
                <Bookmark className="h-4 w-4 text-[#1246b5]" />
                Track Participation
              </h2>
              {opp.userApplication && (
                <StatusBadge
                  variant={
                    opp.userApplication.verificationType === "cit_verified"
                      ? "confirmed"
                      : "neutral"
                  }
                >
                  {opp.userApplication.verificationType === "cit_verified"
                    ? "CIT Verified"
                    : "Self-Reported"}
                </StatusBadge>
              )}
            </div>

            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-[#091e3a]">
                Current Status
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm font-semibold"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#091e3a]">
                Personal Notes / Prep Checklist
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add reminder notes or submission details..."
                  className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
                />
              </label>

              <button
                type="button"
                disabled={busy}
                onClick={() => void saveTracking(status)}
                className="w-full rounded-xl bg-[#091e3a] py-2.5 text-xs font-bold text-white hover:bg-[#13315c] disabled:opacity-50"
              >
                {busy ? "Saving..." : "Save to My Tracker"}
              </button>
            </div>
          </div>

          {/* Source Attribution & Report Outdated */}
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-5 text-xs text-[#3e526b]">
            <div className="flex items-center gap-2 font-bold text-[#091e3a]">
              <ShieldCheck className="h-4 w-4 text-[#1246b5]" />
              Source Attribution
            </div>
            <p className="mt-1.5">
              <strong>Source:</strong> {opp.sourceName}
            </p>
            <p className="mt-1">
              <strong>Last Checked:</strong>{" "}
              {new Date(opp.lastCheckedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
            <a
              href={opp.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-bold text-[#1246b5] hover:underline"
            >
              View Original Source <ExternalLink className="h-3 w-3" />
            </a>

            <div className="mt-4 border-t border-[#d7e1ef] pt-3">
              <button
                type="button"
                onClick={() => setReportOpen((p) => !p)}
                className="inline-flex items-center gap-1.5 font-semibold text-amber-800 hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                Report outdated or incorrect info
              </button>
              {reportOpen && (
                <form onSubmit={submitReport} className="mt-3 space-y-2">
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full rounded-lg border border-[#b6c6de] px-2.5 py-1.5 text-xs"
                  >
                    <option>Deadline changed or closed</option>
                    <option>Broken application link</option>
                    <option>Incorrect eligibility details</option>
                    <option>Duplicate listing</option>
                  </select>
                  <textarea
                    rows={2}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Optional details..."
                    className="w-full rounded-lg border border-[#b6c6de] px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <AlertTriangle className="h-3 w-3" />
                    Submit Report
                  </button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
