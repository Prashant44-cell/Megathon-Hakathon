"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileUp,
  Lock,
  Plus,
  Send,
  Save,
  X,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { AuthUser } from "@/lib/auth";
import type { ParsedChallenge, ParsedEventConfig } from "@/lib/server-data";

const SUGGESTED_TAGS = [
  "Next.js",
  "TypeScript",
  "Python",
  "FastAPI",
  "TensorFlow",
  "PyTorch",
  "Cloudflare D1",
  "PostgreSQL",
  "ESP32 / IoT",
  "Docker",
];

interface SubmissionWorkspaceProps {
  user: AuthUser;
  config: ParsedEventConfig;
  challenges: ParsedChallenge[];
  deadlinePassed: boolean;
  team: {
    id: string;
    name: string;
    leaderUserId: string;
    challengeId: string | null;
    memberCount: number;
  } | null;
  initialSubmission: {
    id: string;
    challengeId: string;
    title: string;
    description: string;
    techStack: string[];
    repoUrl: string;
    demoUrl: string;
    status: string;
    submittedAt: string | null;
    updatedAt: string;
    presentationFile: {
      id: string;
      filename: string;
      byteSize: number;
    } | null;
  } | null;
}

export function SubmissionWorkspace({
  user,
  config,
  challenges,
  deadlinePassed,
  team,
  initialSubmission,
}: SubmissionWorkspaceProps) {
  const router = useRouter();
  const [challengeId, setChallengeId] = useState(
    initialSubmission?.challengeId ||
      team?.challengeId ||
      challenges[0]?.id ||
      ""
  );
  const [title, setTitle] = useState(initialSubmission?.title ?? "");
  const [description, setDescription] = useState(
    initialSubmission?.description ?? ""
  );
  const [techStack, setTechStack] = useState<string[]>(
    initialSubmission?.techStack ?? []
  );
  const [tagInput, setTagInput] = useState("");
  const [repoUrl, setRepoUrl] = useState(initialSubmission?.repoUrl ?? "");
  const [demoUrl, setDemoUrl] = useState(initialSubmission?.demoUrl ?? "");
  const [uploadedFile, setUploadedFile] = useState(
    initialSubmission?.presentationFile ?? null
  );
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!team) {
    return (
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-10 text-center">
        <h2 className="font-display text-2xl font-bold text-[#091e3a]">
          Team Required Before Submitting
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#3e526b]">
          Megathon accepts unified team submissions ({config.minTeamSize}–
          {config.maxTeamSize} members). Create a team or join one with an
          invite code first.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white"
        >
          Go to Participant Dashboard
        </Link>
      </div>
    );
  }

  const isLeader = team.leaderUserId === user.id;
  const isLocked = initialSubmission?.status === "submitted";

  function addTag(raw: string) {
    const clean = raw.trim();
    if (!clean || techStack.includes(clean) || techStack.length >= 15) return;
    setTechStack((prev) => [...prev, clean]);
    setTagInput("");
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setSuccess("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        error?: string;
        file?: { id: string; filename: string; byteSize: number };
      };
      if (!res.ok || !json.file) {
        setError(json.error ?? "Upload failed.");
        return;
      }
      setUploadedFile(json.file);
      setSuccess(`Uploaded ${json.file.filename} securely.`);
    } catch {
      setError("Network error during file upload.");
    } finally {
      setUploading(false);
    }
  }

  async function submitProject(mode: "draft" | "submitted") {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          challengeId,
          title,
          description,
          techStack,
          repoUrl,
          demoUrl,
          presentationFileId: uploadedFile?.id ?? null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to save submission.");
        return;
      }
      setSuccess(
        mode === "submitted"
          ? "Final project locked and submitted for evaluation!"
          : "Draft saved safely. You can continue refining before locking final submission."
      );
      router.refresh();
    } catch {
      setError("Network error while saving submission.");
    } finally {
      setBusy(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitProject("draft");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1246b5] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#5c708a]">
            Team: <strong>{team.name}</strong> ({team.memberCount}/
            {config.maxTeamSize})
          </span>
          <StatusBadge
            variant={
              isLocked ? "confirmed" : initialSubmission ? "proposed" : "tba"
            }
          >
            {isLocked
              ? "Final Submission Locked"
              : initialSubmission
                ? "Draft Saved"
                : "New Submission"}
          </StatusBadge>
        </div>
      </div>

      {isLocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <div className="font-bold">
              Final Submission Locked on{" "}
              {initialSubmission?.submittedAt
                ? new Date(initialSubmission.submittedAt).toLocaleString("en-IN")
                : "record"}
            </div>
            <p className="mt-1 text-xs">
              Your team&apos;s project has been submitted for judge assignment.
              Edits are disabled unless an organizer reopens the submission.
            </p>
          </div>
        </div>
      )}

      {deadlinePassed && !isLocked && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-900">
          The submission cutoff has passed. New submissions or edits are closed.
        </div>
      )}

      <form
        onSubmit={handleFormSubmit}
        className="space-y-6 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="sub-challenge"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Selected Problem Statement *
            </label>
            <select
              id="sub-challenge"
              disabled={isLocked || deadlinePassed}
              value={challengeId}
              onChange={(e) => setChallengeId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
            >
              {challenges.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.code} — {ch.title} ({ch.theme})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-title"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Project Title *
            </label>
            <input
              id="sub-title"
              required
              minLength={3}
              maxLength={120}
              disabled={isLocked || deadlinePassed}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., GridPulse — Autonomous Campus Power Copilot"
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-desc"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Project Description, Architecture & Impact *
            </label>
            <textarea
              id="sub-desc"
              required
              minLength={10}
              maxLength={4000}
              rows={5}
              disabled={isLocked || deadlinePassed}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem solved, architecture, key engineering decisions, and measurable results..."
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
            />
          </div>

          {/* Tech Stack Tags */}
          <div className="sm:col-span-2">
            <span className="block text-sm font-semibold text-[#091e3a]">
              Technology Stack *
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {techStack.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-[#091e3a] px-3 py-1 text-xs font-semibold text-white"
                >
                  {tag}
                  {!isLocked && !deadlinePassed && (
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={() =>
                        setTechStack((prev) => prev.filter((t) => t !== tag))
                      }
                      className="rounded-full p-0.5 hover:bg-white/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            {!isLocked && !deadlinePassed && (
              <>
                <div className="mt-3 flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                    placeholder="Add technology (e.g. React, Python) and press Add"
                    className="flex-1 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => addTag(tagInput)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#1246b5] px-4 py-2 text-xs font-bold text-[#1246b5] hover:bg-[#e8f0fe]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED_TAGS.filter((t) => !techStack.includes(t)).map(
                    (sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => addTag(sug)}
                        className="rounded-md border border-[#d7e1ef] bg-[#f8fafd] px-2 py-1 text-[11px] font-medium text-[#3e526b] hover:bg-[#e8f0fe]"
                      >
                        + {sug}
                      </button>
                    )
                  )}
                </div>
              </>
            )}
          </div>

          <div>
            <label
              htmlFor="sub-repo"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Repository URL (HTTPS) *
            </label>
            <input
              id="sub-repo"
              type="url"
              disabled={isLocked || deadlinePassed}
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/your-team/project"
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="sub-demo"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Live Demo / Video Walkthrough URL
            </label>
            <input
              id="sub-demo"
              type="url"
              disabled={isLocked || deadlinePassed}
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://your-demo-app.example.com"
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
            />
          </div>

          {/* Presentation Upload */}
          <div className="sm:col-span-2">
            <span className="block text-sm font-semibold text-[#091e3a]">
              Protected Presentation Deck Upload (.pdf, .ppt, .pptx · max 4 MB)
            </span>
            <div className="mt-2 rounded-xl border border-dashed border-[#b6c6de] bg-[#f8fafd] p-4">
              {uploadedFile && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d7e1ef] bg-white px-3.5 py-2.5 text-xs">
                  <div>
                    <strong className="text-[#091e3a]">
                      {uploadedFile.filename}
                    </strong>{" "}
                    <span className="text-[#5c708a]">
                      ({Math.max(1, Math.round(uploadedFile.byteSize / 1024))} KB)
                    </span>
                  </div>
                  <a
                    href={`/api/uploads/${uploadedFile.id}`}
                    className="inline-flex items-center gap-1 font-bold text-[#1246b5] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Deck
                  </a>
                </div>
              )}

              {!isLocked && !deadlinePassed && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#b6c6de] bg-white px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#e8f0fe]">
                  <FileUp className="h-4 w-4 text-[#1246b5]" />
                  <span>
                    {uploading
                      ? "Uploading securely..."
                      : uploadedFile
                        ? "Replace Presentation File"
                        : "Choose Presentation File"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.ppt,.pptx"
                    disabled={uploading}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {!isLocked && !deadlinePassed && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d7e1ef] pt-5">
            <button
              type="submit"
              disabled={busy || uploading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#1246b5] bg-white px-5 py-3 text-sm font-bold text-[#1246b5] hover:bg-[#e8f0fe] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {busy ? "Saving..." : "Save Draft"}
            </button>

            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                disabled={busy || uploading || !isLeader}
                onClick={() => void submitProject("submitted")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0e3894] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Submit Final Project
              </button>
              {!isLeader && (
                <span className="text-[11px] font-medium text-amber-800">
                  Only your Team Leader can lock the final submission.
                </span>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
