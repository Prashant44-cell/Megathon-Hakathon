"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Download,
  GraduationCap,
  Send,
  Users,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { ParsedOpportunity } from "@/lib/server-data";

interface FacultyDashboardProps {
  data: {
    assignments: { id: string; department: string; academicYear: string }[];
    students: {
      id: string;
      fullName: string;
      email: string;
      department: string;
      yearOfStudy: string;
      registrationCode: string;
      skills: string[];
      profileCompleted: boolean;
      trackedCount: number;
      activeCount: number;
      completedCount: number;
      needsSupport: boolean;
    }[];
    opportunities: ParsedOpportunity[];
    participation: {
      applicationId: string;
      studentId: string;
      studentName: string;
      studentRegCode: string;
      department: string;
      yearOfStudy: string;
      opportunityId: string;
      opportunityTitle: string;
      category: string;
      domain: string;
      deadlineAt: string;
      status: string;
      verificationType: string;
      notes: string;
      projectUrl: string;
      outcomeSummary: string;
      certificateFile: { id: string; filename: string } | null;
      updatedAt: string;
    }[];
    recommendations: {
      id: string;
      opportunityTitle: string;
      targetType: string;
      targetDepartment: string | null;
      targetYear: string | null;
      note: string;
      guidance: string;
      createdAt: string;
    }[];
  };
}

export function FacultyDashboard({ data }: FacultyDashboardProps) {
  const router = useRouter();
  const [opportunityId, setOpportunityId] = useState(
    data.opportunities[0]?.id ?? ""
  );
  const [targetType, setTargetType] = useState<
    "department" | "cohort" | "student"
  >("department");
  const [targetDepartment, setTargetDepartment] = useState(
    data.assignments[0]?.department ?? "B.E. Computer Science & Engineering"
  );
  const [targetYear, setTargetYear] = useState("ALL");
  const [targetUserId, setTargetUserId] = useState(
    data.students[0]?.id ?? ""
  );
  const [note, setNote] = useState("");
  const [guidance, setGuidance] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  async function handleRecommend(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setToast("");
    try {
      const res = await fetch("/api/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recommend",
          opportunityId,
          targetType,
          targetDepartment: targetType !== "student" ? targetDepartment : null,
          targetYear: targetType === "cohort" ? targetYear : "ALL",
          targetUserId: targetType === "student" ? targetUserId : null,
          note,
          guidance,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        notifiedCount?: number;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to send recommendation.");
        return;
      }
      setNote("");
      setGuidance("");
      setToast(
        `Recommendation sent and notified ${json.notifiedCount ?? 0} student(s).`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleVerify(applicationId: string, verified: boolean) {
    setBusy(true);
    setToast("");
    try {
      const res = await fetch("/api/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verifyOutcome",
          applicationId,
          verified,
        }),
      });
      if (res.ok) {
        setToast(
          verified
            ? "Marked participation outcome as CIT Verified."
            : "Reverted to Self-Reported."
        );
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function exportReportCsv() {
    const headers = [
      "StudentRegCode",
      "StudentName",
      "Department",
      "Year",
      "Opportunity",
      "Category",
      "Status",
      "Verification",
      "Outcome",
    ];
    const rows = data.participation.map((p) =>
      [
        p.studentRegCode,
        p.studentName,
        p.department,
        p.yearOfStudy,
        p.opportunityTitle,
        p.category,
        p.status,
        p.verificationType,
        p.outcomeSummary,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cit-faculty-participation-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Aggregate counts by category
  const byCategory = data.participation.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.category] = (acc[item.category] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-8">
      {/* Authorized Academic Groups */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d7e1ef] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase text-[#5c708a]">
            Authorized Groups:
          </span>
          {data.assignments.length > 0 ? (
            data.assignments.map((a) => (
              <StatusBadge key={a.id} variant="neutral">
                {a.department} ({a.academicYear})
              </StatusBadge>
            ))
          ) : (
            <StatusBadge variant="proposed">All (Admin View)</StatusBadge>
          )}
        </div>
        <button
          type="button"
          onClick={exportReportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#091e3a] px-4 py-2 text-xs font-bold text-white"
        >
          <Download className="h-3.5 w-3.5" />
          Export Participation CSV
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Aggregate Engagement Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-4">
          <div className="text-xs font-bold uppercase text-[#5c708a]">
            Authorized Students
          </div>
          <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#091e3a]">
            {data.students.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-4">
          <div className="text-xs font-bold uppercase text-[#5c708a]">
            Need Mentoring / Inactive
          </div>
          <div className="mt-1 font-mono-tech text-2xl font-extrabold text-amber-700">
            {data.students.filter((s) => s.needsSupport).length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-4">
          <div className="text-xs font-bold uppercase text-[#5c708a]">
            Tracked Participations
          </div>
          <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#1246b5]">
            {data.participation.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-4">
          <div className="text-xs font-bold uppercase text-[#5c708a]">
            CIT-Verified Outcomes
          </div>
          <div className="mt-1 font-mono-tech text-2xl font-extrabold text-emerald-700">
            {
              data.participation.filter(
                (p) => p.verificationType === "cit_verified"
              ).length
            }
          </div>
        </div>
      </div>

      {/* Recommend Opportunity Form + Sent Recommendations */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleRecommend}
          className="space-y-4 rounded-2xl border border-[#d7e1ef] bg-white p-6 lg:col-span-6"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
            <GraduationCap className="h-5 w-5 text-[#1246b5]" />
            Recommend Opportunity to Students
          </h2>
          <label className="block text-xs font-semibold text-[#091e3a]">
            Select Opportunity
            <select
              value={opportunityId}
              onChange={(e) => setOpportunityId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs font-semibold"
            >
              {data.opportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  [{o.category}] {o.title}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#091e3a]">
              Target Audience
              <select
                value={targetType}
                onChange={(e) =>
                  setTargetType(e.target.value as typeof targetType)
                }
                className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              >
                <option value="department">Entire Department</option>
                <option value="cohort">Specific Year Cohort</option>
                <option value="student">Individual Student</option>
              </select>
            </label>

            {targetType === "student" ? (
              <label className="text-xs font-semibold text-[#091e3a]">
                Student
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
                >
                  {data.students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} ({st.yearOfStudy})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="text-xs font-semibold text-[#091e3a]">
                Department
                <input
                  value={targetDepartment}
                  onChange={(e) => setTargetDepartment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
                />
              </label>
            )}
          </div>

          {targetType === "cohort" && (
            <label className="block text-xs font-semibold text-[#091e3a]">
              Academic Year
              <select
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </label>
          )}

          <label className="block text-xs font-semibold text-[#091e3a]">
            Recommendation Note *
            <textarea
              required
              minLength={5}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Why is this a strong match for this group?"
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs font-semibold text-[#091e3a]">
            Application Guidance (Optional)
            <textarea
              rows={2}
              value={guidance}
              onChange={(e) => setGuidance(e.target.value)}
              placeholder="Tips on abstract preparation, prerequisites, or faculty office hours..."
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] py-2.5 text-xs font-bold text-white"
          >
            <Send className="h-4 w-4" />
            Send Recommendation & Notify Students
          </button>
        </form>

        {/* Engagement Breakdown + Recent Recommendations */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <h3 className="font-display text-base font-bold text-[#091e3a]">
              Participation by Category
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {Object.entries(byCategory).map(([cat, count]) => (
                <div
                  key={cat}
                  className="flex items-center justify-between rounded-xl border border-[#d7e1ef] bg-[#f8fafd] px-3 py-2"
                >
                  <span className="font-semibold text-[#091e3a]">{cat}</span>
                  <span className="font-mono-tech font-bold text-[#1246b5]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
            <h3 className="font-display text-base font-bold text-[#091e3a]">
              Recent Faculty Recommendations ({data.recommendations.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {data.recommendations.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3 text-xs"
                >
                  <div className="font-bold text-[#091e3a]">
                    {r.opportunityTitle}
                  </div>
                  <div className="mt-0.5 text-[#5c708a]">
                    Target: {r.targetDepartment ?? r.targetType} ({r.targetYear ?? "ALL"})
                  </div>
                  <p className="mt-1 text-[#3e526b]">{r.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Participation & Achievement Verification Table */}
      <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
          <Award className="h-5 w-5 text-[#1246b5]" />
          Student Participation & Achievement Outcomes
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#d7e1ef] bg-[#f8fafd] uppercase text-[#5c708a]">
              <tr>
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Opportunity</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Outcome / Evidence</th>
                <th className="px-3 py-2.5">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d7e1ef]">
              {data.participation.map((p) => (
                <tr key={p.applicationId}>
                  <td className="px-3 py-3">
                    <div className="font-bold text-[#091e3a]">
                      {p.studentName}
                    </div>
                    <div className="text-[11px] text-[#5c708a]">
                      {p.department} · {p.yearOfStudy}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-semibold text-[#091e3a]">
                    {p.opportunityTitle}
                  </td>
                  <td className="px-3 py-3 font-bold text-[#1246b5]">
                    {p.status}
                  </td>
                  <td className="px-3 py-3">
                    <div>{p.outcomeSummary || "—"}</div>
                    {p.certificateFile && (
                      <a
                        href={`/api/uploads/${p.certificateFile.id}`}
                        className="text-[11px] font-bold text-[#1246b5] underline"
                      >
                        Certificate ({p.certificateFile.filename})
                      </a>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {p.verificationType === "cit_verified" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void toggleVerify(p.applicationId, false)}
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800"
                      >
                        CIT Verified ✓
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void toggleVerify(p.applicationId, true)}
                        className="rounded-lg border border-[#b6c6de] bg-white px-2.5 py-1 font-semibold text-[#091e3a] hover:bg-[#e8f0fe]"
                      >
                        Verify Outcome
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Students Needing Support */}
      <section className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#091e3a]">
          <Users className="h-5 w-5 text-[#1246b5]" />
          Authorized Student Roster ({data.students.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#d7e1ef] bg-[#f8fafd] uppercase text-[#5c708a]">
              <tr>
                <th className="px-3 py-2">Reg ID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Department & Year</th>
                <th className="px-3 py-2">Tracked</th>
                <th className="px-3 py-2">Support Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d7e1ef]">
              {data.students.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-2.5 font-mono-tech font-bold">
                    {s.registrationCode}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-[#091e3a]">
                    {s.fullName}
                  </td>
                  <td className="px-3 py-2.5">
                    {s.department} · {s.yearOfStudy}
                  </td>
                  <td className="px-3 py-2.5 font-mono-tech">
                    {s.trackedCount}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      variant={s.needsSupport ? "proposed" : "confirmed"}
                    >
                      {s.needsSupport ? "Needs Onboarding / Guidance" : "Active"}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
