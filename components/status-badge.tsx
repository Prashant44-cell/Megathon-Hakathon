import { CheckCircle2, Clock, Sparkles, FlaskConical } from "lucide-react";

type BadgeVariant = "confirmed" | "proposed" | "tba" | "demo" | "neutral";

const STYLES: Record<BadgeVariant, string> = {
  confirmed:
    "border-emerald-300 bg-emerald-50 text-emerald-800",
  proposed:
    "border-amber-300 bg-amber-50 text-amber-900",
  tba:
    "border-slate-300 bg-slate-100 text-slate-800",
  demo:
    "border-sky-300 bg-sky-50 text-sky-900",
  neutral:
    "border-[#d7e1ef] bg-white text-[#091e3a]",
};

export function StatusBadge({
  variant,
  children,
  className = "",
}: {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}) {
  const Icon =
    variant === "confirmed"
      ? CheckCircle2
      : variant === "proposed"
        ? Sparkles
        : variant === "tba"
          ? Clock
          : variant === "demo"
            ? FlaskConical
            : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${STYLES[variant]} ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}
