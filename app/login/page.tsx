"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, FlaskConical, Lock, Mail } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Student (CIT CSE 3rd Year)",
    email: "student@megathon-demo.local",
    pass: "MegathonUser!2026",
    role: "student",
  },
  {
    label: "Faculty Mentor (CSE & AI&DS)",
    email: "faculty@megathon-demo.local",
    pass: "MegathonFaculty!2026",
    role: "faculty",
  },
  {
    label: "Assigned Judge (CIT Events)",
    email: "judge@megathon-demo.local",
    pass: "MegathonJudge!2026",
    role: "judge",
  },
  {
    label: "Platform Administrator",
    email: "organizer@megathon-demo.local",
    pass: "MegathonAdmin!2026",
    role: "admin",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submitLogin(targetEmail: string, targetPassword: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const json = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };
      if (!res.ok) {
        setError(json.error ?? "Invalid email or password.");
        return;
      }
      const role = json.user?.role;
      const dest =
        role === "admin"
          ? "/admin"
          : role === "faculty"
            ? "/faculty"
            : role === "judge"
              ? "/judge"
              : "/dashboard";
      router.push(dest);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitLogin(email, password);
  }

  return (
    <main className="blueprint-grid flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="grid w-full max-w-4xl gap-8 lg:grid-cols-12">
        {/* Login Card */}
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-7 shadow-sm sm:p-9 lg:col-span-7">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            MEGATHON @ CIT PORTAL
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a]">
            Sign in to your workspace
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Access your participant dashboard, team invite codes, project
            submissions, judging queue, or organizer console.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#091e3a]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@citchennai.net"
                  className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#091e3a]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#1246b5] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0e3894] disabled:opacity-50"
            >
              {busy ? "Signing in..." : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#3e526b]">
            New to Megathon?{" "}
            <Link
              href="/register"
              className="font-bold text-[#1246b5] hover:underline"
            >
              Register as a student participant
            </Link>
          </p>
        </div>

        {/* Sandbox Evaluation Helper */}
        <aside className="rounded-2xl border border-sky-300 bg-sky-50/80 p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
            <FlaskConical className="h-4 w-4" />
            Sandbox Evaluation Accounts (Demo)
          </div>
          <p className="mt-2 text-xs leading-relaxed text-sky-950/85">
            Use these seeded demo accounts to verify Participant, Judge, and
            Organizer Admin workflows immediately without creating extra test
            users.
          </p>

          <div className="mt-4 space-y-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <div
                key={acc.email}
                className="rounded-xl border border-sky-200 bg-white p-3.5"
              >
                <div className="text-xs font-bold text-[#091e3a]">
                  {acc.label}
                </div>
                <div className="mt-1 font-mono-tech text-[11px] text-[#3e526b]">
                  {acc.email}
                </div>
                <div className="font-mono-tech text-[11px] text-[#5c708a]">
                  {acc.pass}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                    void submitLogin(acc.email, acc.pass);
                  }}
                  className="mt-2.5 w-full rounded-lg border border-[#1246b5]/30 bg-[#e8f0fe] py-1.5 text-xs font-bold text-[#1246b5] hover:bg-[#dce8fd] disabled:opacity-50"
                >
                  Sign in as {acc.role}
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
