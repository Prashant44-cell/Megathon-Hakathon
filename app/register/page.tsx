"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2, Printer } from "lucide-react";

interface RegisteredSummary {
  fullName: string;
  email: string;
  college: string;
  department: string;
  yearOfStudy: string;
  registrationCode: string;
}

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("Chennai Institute of Technology");
  const [department, setDepartment] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("3rd Year");
  const [phone, setPhone] = useState("");
  const [acceptRules, setAcceptRules] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<RegisteredSummary | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          college,
          department,
          yearOfStudy,
          phone,
          acceptRules,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        user?: RegisteredSummary;
      };
      if (!res.ok || !json.user) {
        setError(json.error ?? "Unable to complete registration.");
        return;
      }
      setConfirmed(json.user);
    } catch {
      setError("Network error while registering. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  if (confirmed) {
    return (
      <main className="blueprint-grid px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border-2 border-emerald-300 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                REGISTRATION CONFIRMED
              </p>
              <h1 className="font-display text-2xl font-extrabold text-[#091e3a]">
                Welcome to Megathon @ CIT, {confirmed.fullName}
              </h1>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d7e1ef] pb-3">
              <span className="text-xs font-bold uppercase text-[#5c708a]">
                Participant Confirmation Code
              </span>
              <span className="font-mono-tech rounded-lg bg-[#091e3a] px-3 py-1 text-base font-bold text-amber-300">
                {confirmed.registrationCode}
              </span>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#5c708a]">Student Name</dt>
                <dd className="font-semibold text-[#091e3a]">
                  {confirmed.fullName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5c708a]">Email</dt>
                <dd className="font-semibold text-[#091e3a]">
                  {confirmed.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5c708a]">College / Institution</dt>
                <dd className="font-semibold text-[#091e3a]">
                  {confirmed.college}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5c708a]">Department & Year</dt>
                <dd className="font-semibold text-[#091e3a]">
                  {confirmed.department} · {confirmed.yearOfStudy}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 rounded-xl border border-[#b6c6de] px-4 py-2.5 text-sm font-semibold text-[#091e3a] hover:bg-[#f1f5fb]"
            >
              <Printer className="h-4 w-4" />
              Print Confirmation
            </button>
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-6 py-3 text-sm font-bold text-white hover:bg-[#0e3894]"
            >
              Go to Participant Dashboard
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="blueprint-grid px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#d7e1ef] bg-white p-7 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
          STUDENT PARTICIPANT REGISTRATION
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a]">
          Register for Megathon @ CIT
        </h1>
        <p className="mt-2 text-sm text-[#3e526b]">
          Create your participant profile to receive an official confirmation
          code, create or join a team, and submit your hackathon project.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Full Name *
              </label>
              <input
                id="reg-name"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Dharshini"
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Student Email *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@college.edu.in"
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Password (min 8 chars) *
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Phone Number (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-college"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              College / Institution Name *
            </label>
            <input
              id="reg-college"
              required
              minLength={2}
              maxLength={140}
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-dept"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Department / Degree *
              </label>
              <input
                id="reg-dept"
                required
                minLength={2}
                maxLength={100}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., B.E. CSE / B.Tech AI&DS"
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-year"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Year of Study *
              </label>
              <select
                id="reg-year"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-3.5 text-xs leading-relaxed text-[#3e526b]">
            <input
              type="checkbox"
              required
              checked={acceptRules}
              onChange={(e) => setAcceptRules(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#b6c6de] text-[#1246b5]"
            />
            <span>
              I confirm my student details are accurate and agree to the{" "}
              <Link href="/terms" className="font-bold text-[#1246b5] underline">
                Megathon Rules, Terms & Code of Conduct
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-bold text-[#1246b5] underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#0e3894] disabled:opacity-50"
          >
            {busy ? "Creating registration..." : "Complete Registration"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#3e526b]">
          Already registered?{" "}
          <Link href="/login" className="font-bold text-[#1246b5] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </main>
  );
}
