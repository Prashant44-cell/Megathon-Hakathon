"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Info,
  Mail,
  Save,
} from "lucide-react";
import { StatusBadge } from "./status-badge";

interface NotificationItem {
  id: string;
  type: string;
  opportunityId: string | null;
  title: string;
  body: string;
  actionUrl: string;
  isRead: boolean;
  isObsolete: boolean;
  emailStatus: string;
  createdAt: string;
}

interface NotificationPrefs {
  emailEnabled: boolean;
  digestFrequency: string;
  notifyNewMatches: boolean;
  notifyDeadlines: boolean;
  notifyFacultyRecs: boolean;
  notifySavedUpdates: boolean;
  reminderDaysBefore: number;
}

export function NotificationsCenter({
  items,
  initialPrefs,
  emailProviderConfigured,
}: {
  items: NotificationItem[];
  initialPrefs: NotificationPrefs;
  emailProviderConfigured: boolean;
}) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(initialPrefs);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  async function callNotifApi(
    payload: Record<string, unknown>,
    okMsg?: string
  ) {
    setBusy(true);
    setToast("");
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        if (okMsg) setToast(okMsg);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function savePrefs(e: FormEvent) {
    e.preventDefault();
    await callNotifApi(
      { action: "updatePrefs", ...prefs },
      "Notification preferences updated."
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Notifications List */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d7e1ef] bg-white p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#091e3a]">
            <Bell className="h-4 w-4 text-[#1246b5]" />
            <span>Inbox ({items.filter((i) => !i.isRead).length} unread)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void callNotifApi(
                  { action: "sweep" },
                  "Checked upcoming saved deadlines and cancelled obsolete reminders."
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#1246b5]/30 bg-[#e8f0fe] px-3 py-1.5 text-xs font-bold text-[#1246b5]"
            >
              <Clock className="h-3.5 w-3.5" />
              Refresh Reminders
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void callNotifApi(
                  { action: "markAllRead" },
                  "All notifications marked as read."
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] px-3 py-1.5 text-xs font-bold text-[#091e3a]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-10 text-center text-sm text-[#5c708a]">
            No notifications yet. Save opportunities or update your profile to
            receive matching alerts and deadline reminders.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <article
                key={n.id}
                className={`rounded-2xl border p-5 ${
                  n.isObsolete
                    ? "border-slate-200 bg-slate-50 opacity-70"
                    : n.isRead
                      ? "border-[#d7e1ef] bg-white"
                      : "border-[#1246b5]/40 bg-[#f8fbff] shadow-xs"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech text-[11px] font-bold uppercase text-[#1246b5]">
                      {n.type.replace("_", " ")}
                    </span>
                    {!n.isRead && !n.isObsolete && (
                      <StatusBadge variant="proposed">Unread</StatusBadge>
                    )}
                    {n.isObsolete && (
                      <StatusBadge variant="tba">
                        Cancelled / Closed
                      </StatusBadge>
                    )}
                  </div>
                  <span className="text-[11px] text-[#5c708a]">
                    {new Date(n.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>

                <h2 className="mt-2 font-display text-base font-bold text-[#091e3a]">
                  {n.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#3e526b]">
                  {n.body}
                </p>

                <div className="mt-3 flex items-center justify-between">
                  <Link
                    href={n.actionUrl}
                    className="text-xs font-bold text-[#1246b5] hover:underline"
                  >
                    Open details →
                  </Link>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() =>
                        void callNotifApi({ action: "markRead", id: n.id })
                      }
                      className="text-xs font-semibold text-[#5c708a] hover:text-[#091e3a]"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Preferences */}
      <form
        onSubmit={savePrefs}
        className="h-fit space-y-5 rounded-2xl border border-[#d7e1ef] bg-white p-6 shadow-xs lg:col-span-5"
      >
        <h2 className="font-display text-lg font-bold text-[#091e3a]">
          Notification & Reminder Preferences
        </h2>

        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-950">
          <div className="flex items-center gap-2 font-bold">
            <Mail className="h-4 w-4" />
            <span>
              Email Delivery:{" "}
              {emailProviderConfigured
                ? "Resend Connected"
                : "Not Connected (In-App Only)"}
            </span>
          </div>
          {!emailProviderConfigured && (
            <p className="mt-1 leading-relaxed">
              Configure <code className="font-mono-tech">RESEND_API_KEY</code>{" "}
              and <code className="font-mono-tech">EMAIL_FROM</code> in
              environment variables to enable live outbound email digests.
            </p>
          )}
        </div>

        <label className="block text-xs font-semibold text-[#091e3a]">
          Digest Frequency
          <select
            value={prefs.digestFrequency}
            onChange={(e) =>
              setPrefs({ ...prefs, digestFrequency: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
          >
            <option value="instant">Instant In-App Alerts</option>
            <option value="daily">Daily Digest</option>
            <option value="weekly">Weekly Digest</option>
            <option value="off">Paused / Opt Out All</option>
          </select>
        </label>

        <label className="block text-xs font-semibold text-[#091e3a]">
          Deadline Reminder Lead Time (Days Before Cutoff)
          <input
            type="number"
            min={1}
            max={14}
            value={prefs.reminderDaysBefore}
            onChange={(e) =>
              setPrefs({ ...prefs, reminderDaysBefore: Number(e.target.value) })
            }
            className="mt-1 w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3 py-2 text-sm"
          />
        </label>

        <div className="space-y-2.5 border-t border-[#d7e1ef] pt-3 text-xs font-semibold text-[#091e3a]">
          {[
            ["notifyNewMatches", "New matching opportunities"],
            ["notifyDeadlines", "Approaching deadline reminders"],
            ["notifyFacultyRecs", "Faculty recommendations & guidance"],
            ["notifySavedUpdates", "Changes to saved opportunities"],
            ["emailEnabled", "Attempt email delivery when configured"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(prefs[key as keyof NotificationPrefs])}
                onChange={(e) =>
                  setPrefs({ ...prefs, [key]: e.target.checked })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[#5c708a]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Duplicate alerts are prevented automatically, and reminders for
            expired or withdrawn opportunities are cancelled.
          </span>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1246b5] py-2.5 text-sm font-bold text-white"
        >
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </form>
    </div>
  );
}
