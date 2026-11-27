"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Clock } from "lucide-react";
import { StatusBadge } from "./status-badge";

interface CountdownProps {
  datesConfirmed: boolean;
  targetIso: string;
  targetLabel: string;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function computeParts(targetIso: string): TimeParts {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, expired: false };
}

export function CountdownTimer({
  datesConfirmed,
  targetIso,
  targetLabel,
}: CountdownProps) {
  const [parts, setParts] = useState<TimeParts | null>(null);

  useEffect(() => {
    if (!datesConfirmed || !targetIso) return;
    const update = () => setParts(computeParts(targetIso));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [datesConfirmed, targetIso]);

  if (!datesConfirmed || !targetIso) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-[#091e3a]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Clock className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <span>Official Event Countdown</span>
          </div>
          <StatusBadge variant="tba">To be announced</StatusBadge>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-amber-950/85">
          Exact hackathon dates and countdown timer will activate automatically
          once CIT organizers confirm official schedule milestones in the Admin
          Console.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#1246b5]/25 bg-[#091e3a] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200">
          <CalendarClock className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>{targetLabel}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Confirmed Date
        </span>
      </div>

      {!parts ? (
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {["Days", "Hrs", "Min", "Sec"].map((unit) => (
            <div key={unit} className="rounded-lg bg-white/10 px-2 py-2.5">
              <div className="font-mono-tech text-xl font-semibold">--</div>
              <div className="text-[11px] text-sky-200">{unit}</div>
            </div>
          ))}
        </div>
      ) : parts.expired ? (
        <p className="mt-3 text-sm font-medium text-amber-200">
          Target milestone reached ({new Date(targetIso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}). Check the Timeline for the current stage.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-4 gap-2 text-center" aria-live="polite">
          {[
            { label: "Days", val: parts.days },
            { label: "Hrs", val: parts.hours },
            { label: "Min", val: parts.minutes },
            { label: "Sec", val: parts.seconds },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-white/10 px-2 py-2">
              <div className="font-mono-tech text-xl font-bold tabular-nums text-white sm:text-2xl">
                {String(item.val).padStart(2, "0")}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-sky-200">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
