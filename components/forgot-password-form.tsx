"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";

export function ForgotPasswordForm({
  initialToken = "",
}: {
  initialToken?: string;
}) {
  const router = useRouter();
  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");

  async function requestReset(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    setDevResetUrl("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        devPreviewResetUrl?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Unable to process recovery request.");
        return;
      }
      setMessage(json.message ?? "Recovery request submitted.");
      if (json.devPreviewResetUrl) {
        setDevResetUrl(json.devPreviewResetUrl);
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function completeReset(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: newPassword }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error ?? "Could not reset password.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-lg rounded-2xl border border-[#d7e1ef] bg-white p-7 shadow-sm sm:p-9">
      <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
        ACCOUNT RECOVERY
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a]">
        {token ? "Set a new password" : "Recover your password"}
      </h1>
      <p className="mt-2 text-sm text-[#3e526b]">
        {token
          ? "Choose a new password (minimum 8 characters) to restore access."
          : "Enter your registered email address to initiate password recovery."}
      </p>

      {!token ? (
        <form onSubmit={requestReset} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              Registered Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu.in"
                className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {message && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-950">
              <p className="font-semibold">{message}</p>
              {devResetUrl && (
                <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
                  <div className="font-bold">
                    Local Sandbox Recovery Link (No external SMTP/Resend key
                    configured):
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = new URL(devResetUrl);
                      const tok = parsed.searchParams.get("token") ?? "";
                      setToken(tok);
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#1246b5] px-3 py-1.5 font-bold text-white"
                  >
                    Open Reset Form Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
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

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white hover:bg-[#0e3894] disabled:opacity-50"
          >
            {busy ? "Generating recovery link..." : "Request Recovery Link"}
          </button>
        </form>
      ) : (
        <form onSubmit={completeReset} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="new-pass"
              className="block text-sm font-semibold text-[#091e3a]"
            >
              New Password (min 8 chars)
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
              <input
                id="new-pass"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white hover:bg-[#0e3894] disabled:opacity-50"
          >
            {busy ? "Updating password..." : "Reset Password & Sign In"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#3e526b]">
        Remembered your password?{" "}
        <Link href="/login" className="font-bold text-[#1246b5] hover:underline">
          Back to Log in
        </Link>
      </p>
    </div>
  );
}
