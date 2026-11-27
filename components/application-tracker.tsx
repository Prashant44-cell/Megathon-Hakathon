"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileUp,
  Save,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";

const ALL_STATUSES = [
  "Saved",
  "Preparing",
  "Applied",
  "Shortlisted",
  "Participating",
  "Completed",
  "Not Selected",
  "Withdrawn",
  "Closed",
];

function TrackerCard({
  opp,
  onRefresh,
}: {
  opp: ParsedOpportunity;
  onRefresh: () => void;
}) {
  const app = opp.userApplication!;
  const [status, setStatus] = useState(app.status);
  const [notes, setNotes] = useState(app.notes);
  const [projectUrl, setProjectUrl] = useState(app.projectUrl);
  const [outcomeSummary, setOutcomeSummary] = useState(app.outcomeSummary);
  const [certId, setCertId] = useState<string | null>(app.certificateFileId);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");

  async function saveChanges() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId: opp.id,
          status,
          notes,
          projectUrl,
          outcomeSummary,
          certificateFileId: certId,
        }),
      });
      if (res.ok) {
        setMsg("Saved!");
        onRefresh();
      } else {
        const j = (await res.json()) as { error?: string };
        setMsg(j.error ?? "Failed to save.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function removeEntry() {
    setBusy(true);
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove", opportunityId: opp.id }),
      });
      onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function uploadCertificate(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("scope", "personal");
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = (await res.json()) as { file?: { id: string } };
      if (res.ok && json.file) {
        setCertId(json.file.id);
        setMsg("Certificate uploaded — click Save to attach.");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <article className="rounded-2xl border border-[#d7e1ef] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded bg-[#e8f0fe] px-2 py-0.5 text-[11px] font-bold text-[#1246b5]">
              {opp.category}
            </span>
            <StatusBadge
              variant={
                app.verificationType === "cit_verified"
                  ? "confirmed"
                  : "neutral"
              }
            >
              {app.verificationType === "cit_verified"
                ? "CIT Verified"
                : "Self-Reported"}
            </StatusBadge>
          </div>
          <h2 className="mt-2 font-display text-lg font-bold text-[#091e3a]">
            <Link href={`/opportunities/${opp.id}`} className="hover:text-[#1246b5]">
              {opp.title}
            </Link>
          </h2>
          <p className="text-xs text-[#5c708a]">
            {opp.organizer} · Deadline:{" "}
            {new Date(opp.registrationDeadlineAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!opp.isCitHosted && (
            <a
              href={opp.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] px-2.5 py-1.5 text-xs font-semibold text-[#1246b5]"
            >
              Official Site <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={removeEntry}
            aria-label="Remove from tracker"
            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-[#091e3a]">
          Participation Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs font-bold"
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#091e3a]">
          Project / Submission URL (HTTPS)
          <input
            type="url"
            value={projectUrl}
            onChange={(e) => setProjectUrl(e.target.value)}
            placeholder="https://github.com/..."
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
          />
        </label>
        <label className="text-xs font-semibold text-[#091e3a]">
          Notes
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Prep notes or confirmation ID"
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
          />
        </label>
        <label className="text-xs font-semibold text-[#091e3a]">
          Outcome / Result Summary
          <input
            value={outcomeSummary}
            onChange={(e) => setOutcomeSummary(e.target.value)}
            placeholder="e.g., Top 10 Finalist / Completed"
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#d7e1ef] pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-3 py-1.5 text-xs font-semibold text-[#091e3a]">
            <FileUp className="h-3.5 w-3.5 text-[#1246b5]" />
            <span>{uploading ? "Uploading..." : "Attach Certificate PDF"}</span>
            <input
              type="file"
              accept=".pdf"
              onChange={uploadCertificate}
              className="sr-only"
            />
          </label>
          {certId && (
            <a
              href={`/api/uploads/${certId}`}
              className="text-xs font-bold text-[#1246b5] underline"
            >
              View Evidence PDF
            </a>
          )}
          {msg && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {msg}
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={saveChanges}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1246b5] px-4 py-2 text-xs font-bold text-white hover:bg-[#0e3894]"
        >
          <Save className="h-3.5 w-3.5" />
          Save Status
        </button>
      </div>
    </article>
  );
}

export function ApplicationTracker({ items }: { items: ParsedOpportunity[] }) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState("All");

  const filtered = items.filter(
    (i) =>
      filterStatus === "All" || i.userApplication?.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d7e1ef] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Saved", "Preparing", "Applied", "Participating", "Completed"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  filterStatus === st
                    ? "bg-[#091e3a] text-white"
                    : "bg-[#f8fafd] text-[#3e526b] hover:bg-[#e8f0fe]"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
        <span className="text-xs text-[#5c708a]">
          External statuses are <strong>Self-Reported</strong> until verified by
          CIT faculty.
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-12 text-center">
          <h2 className="font-display text-xl font-bold text-[#091e3a]">
            No tracked opportunities in this status
          </h2>
          <p className="mt-1 text-sm text-[#3e526b]">
            Explore opportunities and save or track your applications here.
          </p>
          <Link
            href="/opportunities"
            className="mt-4 inline-flex rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
          >
            Discover Opportunities
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((opp) => (
            <TrackerCard
              key={opp.id}
              opp={opp}
              onRefresh={() => router.refresh()}
            />
          ))}
        </div>
      )}
    </div>
  );
}
