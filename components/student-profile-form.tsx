"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Plus,
  Save,
  X,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import type { MatchableProfile } from "@/lib/matching";

const SUGGESTED_SKILLS = [
  "Python",
  "TypeScript",
  "React",
  "Next.js",
  "C++",
  "Java",
  "Machine Learning",
  "SQL",
  "Cybersecurity",
  "Embedded C",
  "ROS",
];

const OPPORTUNITY_TYPES = [
  "Coding Contest",
  "Hackathon",
  "Research Challenge",
  "Internship",
];

export function StudentProfileForm({
  user,
  initialProfile,
  initialDegree,
  initialGradYear,
  initialPortfolio,
  initialGithub,
  initialResumeId,
}: {
  user: AuthUser;
  initialProfile: MatchableProfile;
  initialDegree: string;
  initialGradYear: number;
  initialPortfolio: string;
  initialGithub: string;
  initialResumeId: string | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [college, setCollege] = useState(user.college);
  const [department, setDepartment] = useState(user.department);
  const [degree, setDegree] = useState(initialDegree);
  const [yearOfStudy, setYearOfStudy] = useState(user.yearOfStudy);
  const [graduationYear, setGraduationYear] = useState(initialGradYear);
  const [phone, setPhone] = useState(user.phone);
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [skillInput, setSkillInput] = useState("");
  const [interests, setInterests] = useState<string[]>(
    initialProfile.interests
  );
  const [interestInput, setInterestInput] = useState("");
  const [preferredDomains, setPreferredDomains] = useState<string[]>(
    initialProfile.preferredDomains
  );
  const [domainInput, setDomainInput] = useState("");
  const [experienceLevel, setExperienceLevel] = useState(
    initialProfile.experienceLevel
  );
  const [preferredTypes, setPreferredTypes] = useState<string[]>(
    initialProfile.preferredTypes
  );
  const [preferredMode, setPreferredMode] = useState(
    initialProfile.preferredMode
  );
  const [preferredLocation, setPreferredLocation] = useState(
    initialProfile.preferredLocation
  );
  const [portfolioUrl, setPortfolioUrl] = useState(initialPortfolio);
  const [githubUrl, setGithubUrl] = useState(initialGithub);
  const [resumeFileId, setResumeFileId] = useState<string | null>(
    initialResumeId
  );
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  function addItem(
    raw: string,
    list: string[],
    setter: (v: string[]) => void,
    clearInput: () => void
  ) {
    const clean = raw.trim();
    if (!clean || list.includes(clean)) return;
    setter([...list, clean]);
    clearInput();
  }

  async function uploadResume(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("scope", "personal");
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = (await res.json()) as {
        error?: string;
        file?: { id: string; filename: string };
      };
      if (!res.ok || !json.file) {
        setError(json.error ?? "Resume upload failed.");
        return;
      }
      setResumeFileId(json.file.id);
      setToast(`Uploaded resume: ${json.file.filename}`);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setToast("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          college,
          department,
          degree,
          yearOfStudy,
          graduationYear: Number(graduationYear),
          phone,
          skills,
          interests,
          preferredDomains,
          experienceLevel,
          preferredTypes,
          preferredMode,
          preferredLocation,
          portfolioUrl,
          githubUrl,
          resumeFileId,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Unable to save profile.");
        return;
      }
      setToast(
        "Profile & matching preferences saved! Personalized matches updated."
      );
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs sm:p-8"
    >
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

      {/* Academic Identity */}
      <div>
        <h2 className="font-display text-lg font-bold text-[#091e3a]">
          Academic & Contact Details
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#091e3a]">
            Full Name *
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            College Email
            <input
              readOnly
              value={user.email}
              className="mt-1 w-full rounded-xl border border-[#d7e1ef] bg-slate-100 px-3 py-2 text-sm text-[#5c708a]"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Institution *
            <input
              required
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Department *
            <input
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Degree *
            <input
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="B.E. / B.Tech / M.E."
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-[#091e3a]">
              Academic Year
              <select
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#091e3a]">
              Graduation Year
              <input
                type="number"
                min={2024}
                max={2035}
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="text-xs font-semibold text-[#091e3a]">
            Phone (Optional)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Experience Level
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </label>
        </div>
      </div>

      {/* Skills, Interests & Domains */}
      <div className="space-y-4 border-t border-[#d7e1ef] pt-5">
        <h2 className="font-display text-lg font-bold text-[#091e3a]">
          Skills, Interests & Matching Preferences
        </h2>

        {/* Skills */}
        <div>
          <span className="text-xs font-semibold text-[#091e3a]">Skills</span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((sk) => (
              <span
                key={sk}
                className="inline-flex items-center gap-1 rounded-full bg-[#091e3a] px-3 py-1 text-xs font-semibold text-white"
              >
                {sk}
                <button
                  type="button"
                  onClick={() =>
                    setSkills((prev) => prev.filter((s) => s !== sk))
                  }
                  aria-label={`Remove ${sk}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addItem(skillInput, skills, setSkills, () =>
                    setSkillInput("")
                  );
                }
              }}
              placeholder="Add skill (e.g., Python, TypeScript)"
              className="flex-1 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                addItem(skillInput, skills, setSkills, () => setSkillInput(""))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#1246b5] px-3 py-2 text-xs font-bold text-[#1246b5]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => setSkills((prev) => [...prev, sug])}
                className="rounded border border-[#d7e1ef] bg-[#f8fafd] px-2 py-0.5 text-[11px] font-medium text-[#3e526b] hover:bg-[#e8f0fe]"
              >
                + {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Interests & Preferred Domains */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="text-xs font-semibold text-[#091e3a]">
              Interests
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {interests.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-xs font-semibold text-[#1246b5]"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() =>
                      setInterests((p) => p.filter((x) => x !== item))
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="Add interest (e.g. TinyML)"
                className="flex-1 rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  addItem(interestInput, interests, setInterests, () =>
                    setInterestInput("")
                  )
                }
                className="rounded-lg border border-[#b6c6de] px-2.5 py-1.5 text-xs font-bold"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-[#091e3a]">
              Preferred Domains
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {preferredDomains.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2.5 py-0.5 text-xs font-semibold text-[#1246b5]"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() =>
                      setPreferredDomains((p) => p.filter((x) => x !== item))
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="Add domain (e.g. AI & Machine Learning)"
                className="flex-1 rounded-lg border border-[#b6c6de] bg-[#f8fafd] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  addItem(domainInput, preferredDomains, setPreferredDomains, () =>
                    setDomainInput("")
                  )
                }
                className="rounded-lg border border-[#b6c6de] px-2.5 py-1.5 text-xs font-bold"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Preferred Opportunity Types & Mode */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <span className="text-xs font-semibold text-[#091e3a]">
              Preferred Opportunity Types
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {OPPORTUNITY_TYPES.map((t) => {
                const checked = preferredTypes.includes(t);
                return (
                  <label
                    key={t}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      checked
                        ? "border-[#1246b5] bg-[#e8f0fe] text-[#1246b5]"
                        : "border-[#d7e1ef] bg-[#f8fafd] text-[#3e526b]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPreferredTypes((prev) => [...prev, t]);
                        } else {
                          setPreferredTypes((prev) =>
                            prev.filter((x) => x !== t)
                          );
                        }
                      }}
                    />
                    {t}
                  </label>
                );
              })}
            </div>
          </div>

          <label className="text-xs font-semibold text-[#091e3a]">
            Preferred Mode
            <select
              value={preferredMode}
              onChange={(e) => setPreferredMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            >
              <option value="Any">Any Mode</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Offline">Offline</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Preferred Location
            <input
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
        </div>
      </div>

      {/* Links & Resume Upload */}
      <div className="space-y-4 border-t border-[#d7e1ef] pt-5">
        <h2 className="font-display text-lg font-bold text-[#091e3a]">
          Portfolio, GitHub & Resume (Optional)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#091e3a]">
            GitHub URL (HTTPS)
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#091e3a]">
            Portfolio URL (HTTPS)
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://portfolio.example.dev"
              className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#e8f0fe]">
            <FileUp className="h-4 w-4 text-[#1246b5]" />
            <span>
              {uploading
                ? "Uploading resume..."
                : resumeFileId
                  ? "Replace Resume PDF"
                  : "Upload Resume (.pdf)"}
            </span>
            <input
              type="file"
              accept=".pdf"
              disabled={uploading}
              onChange={uploadResume}
              className="sr-only"
            />
          </label>
          {resumeFileId && (
            <a
              href={`/api/uploads/${resumeFileId}`}
              className="text-xs font-bold text-[#1246b5] underline"
            >
              Download Saved Resume
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-[#d7e1ef] pt-5">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-6 py-3 text-sm font-bold text-white hover:bg-[#0e3894] disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {busy ? "Saving Profile..." : "Save Profile & Matching Preferences"}
        </button>
      </div>
    </form>
  );
}
