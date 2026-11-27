"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Lock,
  Save,
  Scale,
  Send,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedEventConfig } from "@/lib/server-data";
import type { AuthUser } from "@/lib/auth";

export interface JudgeSubmissionItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  repoUrl: string;
  demoUrl: string;
  status: string;
  submittedAt: string | null;
  updatedAt: string;
  isDemo: boolean;
  presentationFile: {
    id: string;
    filename: string;
    byteSize: number;
  } | null;
  team: {
    id: string;
    name: string;
    shortlistStatus: string;
    memberCount: number;
  } | null;
  challenge: {
    id: string;
    code: string;
    theme: string;
    title: string;
  } | null;
  myEvaluation: {
    id: string;
    rubricScores: Record<string, number>;
    totalScore: number;
    feedback: string;
    status: string;
    updatedAt: string;
  } | null;
}

function buildInitialScores(
  config: ParsedEventConfig,
  active: JudgeSubmissionItem
): Record<string, number> {
  const initScores: Record<string, number> = {};
  for (const c of config.rubric) {
    initScores[c.id] =
      active.myEvaluation?.rubricScores[c.id] ?? Math.round(c.weight * 0.7);
  }
  return initScores;
}

function EvaluationStudio({
  user,
  config,
  active,
}: {
  user: AuthUser;
  config: ParsedEventConfig;
  active: JudgeSubmissionItem;
}) {
  const router = useRouter();
  const [scores, setScores] = useState<Record<string, number>>(() =>
    buildInitialScores(config, active)
  );
  const [feedback, setFeedback] = useState(
    () => active.myEvaluation?.feedback ?? ""
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const totalScore = config.rubric.reduce(
    (sum, crit) => sum + (Number(scores[crit.id]) || 0),
    0
  );
  const isEvalLocked =
    active.myEvaluation?.status === "final" && user.role !== "admin";

  async function saveEvaluation(status: "draft" | "final") {
    if (busy) return;
    setBusy(true);
    setError("");
    setToast("");
    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: active.id,
          status,
          rubricScores: scores,
          feedback,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Unable to save evaluation.");
        return;
      }
      setToast(
        status === "final"
          ? "Final evaluation submitted and locked!"
          : "Evaluation draft saved."
      );
      router.refresh();
    } catch {
      setError("Network error while saving evaluation.");
    } finally {
      setBusy(false);
    }
  }

  function handleDraftSubmit(e: FormEvent) {
    e.preventDefault();
    void saveEvaluation("draft");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d7e1ef] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech rounded bg-[#091e3a] px-2.5 py-0.5 text-xs font-bold text-white">
                {active.challenge?.code}
              </span>
              <span className="text-xs font-bold text-[#1246b5]">
                {active.challenge?.theme}
              </span>
              {active.isDemo && (
                <StatusBadge variant="demo">Demo Submission</StatusBadge>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#091e3a]">
              {active.title}
            </h2>
            <p className="mt-1 text-xs text-[#5c708a]">
              Team: <strong>{active.team?.name}</strong> (
              {active.team?.memberCount ?? 0} members) · Track:{" "}
              {active.challenge?.title}
            </p>
          </div>
          <StatusBadge
            variant={active.status === "submitted" ? "confirmed" : "proposed"}
          >
            {active.status === "submitted" ? "Submitted" : "Draft Project"}
          </StatusBadge>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#3e526b]">
          {active.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {active.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#d7e1ef] bg-[#f8fafd] px-2.5 py-1 text-xs font-semibold text-[#091e3a]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {active.repoUrl && (
            <a
              href={active.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#e8f0fe]"
            >
              Source Repository
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {active.demoUrl && (
            <a
              href={active.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#e8f0fe]"
            >
              Live Demo
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {active.presentationFile && (
            <a
              href={`/api/uploads/${active.presentationFile.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#091e3a] px-4 py-2 text-xs font-bold text-white hover:bg-[#13315c]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Deck ({active.presentationFile.filename})
            </a>
          )}
        </div>
      </div>

      {/* Rubric Scoring Form */}
      <form
        onSubmit={handleDraftSubmit}
        className="space-y-5 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#091e3a]">
            Scoring Rubric Evaluation
          </h3>
          <div className="font-mono-tech rounded-xl bg-[#091e3a] px-4 py-1.5 text-lg font-bold text-amber-300">
            {totalScore} / 100
          </div>
        </div>

        {isEvalLocked && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
            <Lock className="h-4 w-4" />
            Your evaluation for this submission has been finalized and locked.
          </div>
        )}

        <div className="space-y-4">
          {config.rubric.map((crit) => {
            const val = Number(scores[crit.id] ?? 0);
            return (
              <div
                key={crit.id}
                className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={`score-${crit.id}`}
                    className="font-display text-sm font-bold text-[#091e3a]"
                  >
                    {crit.name}
                  </label>
                  <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                    {val} / {crit.weight}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5c708a]">
                  {crit.description}
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <input
                    id={`score-${crit.id}`}
                    type="range"
                    min={0}
                    max={crit.weight}
                    disabled={isEvalLocked}
                    value={val}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [crit.id]: Number(e.target.value),
                      }))
                    }
                    className="flex-1 accent-[#1246b5]"
                  />
                  <input
                    type="number"
                    aria-label={`${crit.name} numeric score`}
                    min={0}
                    max={crit.weight}
                    disabled={isEvalLocked}
                    value={val}
                    onChange={(e) => {
                      const clamped = Math.max(
                        0,
                        Math.min(crit.weight, Number(e.target.value) || 0)
                      );
                      setScores((prev) => ({ ...prev, [crit.id]: clamped }));
                    }}
                    className="w-16 rounded-lg border border-[#b6c6de] bg-white px-2 py-1 text-center font-mono-tech text-sm font-bold text-[#091e3a]"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <label
            htmlFor="judge-feedback"
            className="block text-sm font-semibold text-[#091e3a]"
          >
            Constructive Jury Feedback *
          </label>
          <textarea
            id="judge-feedback"
            rows={4}
            disabled={isEvalLocked}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Highlight strengths, technical risks, and suggestions for improvement (min 10 characters to finalize)..."
            className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] disabled:opacity-60"
          />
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

        {toast && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {!isEvalLocked && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d7e1ef] pt-4">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl border border-[#1246b5] bg-white px-5 py-2.5 text-sm font-bold text-[#1246b5] hover:bg-[#e8f0fe]"
            >
              <Save className="h-4 w-4" />
              Save Draft Score
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void saveEvaluation("final")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
            >
              <Send className="h-4 w-4" />
              Submit Final Evaluation
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

export function JudgeDashboard({
  user,
  config,
  items,
}: {
  user: AuthUser;
  config: ParsedEventConfig;
  items: JudgeSubmissionItem[];
}) {
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "");
  const active = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#d7e1ef] bg-white p-12 text-center">
        <Scale className="mx-auto h-10 w-10 text-[#5c708a]" />
        <h2 className="mt-3 font-display text-2xl font-bold text-[#091e3a]">
          No Assigned Submissions Yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#3e526b]">
          Organizers assign project submissions to judges from the Admin
          Console. Once submissions are assigned to your account ({user.email}),
          they will appear here for rubric scoring.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <aside className="space-y-3 lg:col-span-4">
        <div className="rounded-xl border border-[#d7e1ef] bg-white px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#5c708a]">
          Assigned Queue ({items.length})
        </div>
        {items.map((item) => {
          const isSelected = active?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`w-full rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? "border-[#1246b5] bg-white ring-2 ring-[#1246b5]/15 shadow-sm"
                  : "border-[#d7e1ef] bg-white hover:border-[#b6c6de]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-bold text-[#1246b5]">
                  {item.challenge?.code ?? "TRACK"}
                </span>
                <StatusBadge
                  variant={
                    item.myEvaluation?.status === "final"
                      ? "confirmed"
                      : item.myEvaluation
                        ? "proposed"
                        : "tba"
                  }
                >
                  {item.myEvaluation?.status === "final"
                    ? `Final · ${item.myEvaluation.totalScore}/100`
                    : item.myEvaluation
                      ? `Draft · ${item.myEvaluation.totalScore}/100`
                      : "Pending Review"}
                </StatusBadge>
              </div>
              <h2 className="mt-2 font-display text-base font-bold text-[#091e3a]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-[#5c708a]">
                Team: {item.team?.name ?? "Unknown"}
                {item.isDemo ? " · Demo" : ""}
              </p>
            </button>
          );
        })}
      </aside>

      {active && (
        <div className="lg:col-span-8">
          <EvaluationStudio
            key={`${active.id}-${active.myEvaluation?.updatedAt ?? "new"}`}
            user={user}
            config={config}
            active={active}
          />
        </div>
      )}
    </div>
  );
}
