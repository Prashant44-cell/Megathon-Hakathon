import Link from "next/link";
import type { PrizeTier } from "@/lib/cit-data";

function TrophySvg({
  variant,
}: {
  variant: "gold" | "silver" | "bronze";
}) {
  const palette =
    variant === "gold"
      ? {
          cupTop: "#fde68a",
          cupMid: "#f59e0b",
          cupDark: "#b45309",
          rim: "#fef3c7",
          laurel: "#eab308",
          star: "#fffbeb",
        }
      : variant === "silver"
        ? {
            cupTop: "#f8fafc",
            cupMid: "#cbd5e1",
            cupDark: "#64748b",
            rim: "#ffffff",
            laurel: "#cbd5e1",
            star: "#ffffff",
          }
        : {
            cupTop: "#fed7aa",
            cupMid: "#d97706",
            cupDark: "#7c2d12",
            rim: "#ffedd5",
            laurel: "#d97706",
            star: "#ffedd5",
          };

  const gradId = `trophy-${variant}-grad`;

  return (
    <div className="relative flex items-center justify-center">
      {/* Left Laurel Wreath */}
      <svg
        viewBox="0 0 40 52"
        className="h-11 w-8 -mr-1.5 opacity-95"
        aria-hidden="true"
      >
        <path
          d="M32 46 C18 42, 10 28, 14 8"
          fill="none"
          stroke={palette.laurel}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {[
          [13, 12, -35],
          [11, 19, -25],
          [11, 26, -15],
          [14, 33, 0],
          [19, 39, 20],
          [26, 44, 38],
        ].map(([cx, cy, rot], idx) => (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx="4.5"
            ry="2.2"
            transform={`rotate(${rot} ${cx} ${cy})`}
            fill={palette.laurel}
          />
        ))}
      </svg>

      {/* Center Trophy Cup */}
      <svg
        viewBox="0 0 64 64"
        className={variant === "gold" ? "h-16 w-16 drop-shadow-[0_4px_12px_rgba(245,158,11,0.55)]" : "h-13 w-13 drop-shadow-[0_4px_10px_rgba(15,23,42,0.5)]"}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.cupTop} />
            <stop offset="55%" stopColor={palette.cupMid} />
            <stop offset="100%" stopColor={palette.cupDark} />
          </linearGradient>
        </defs>
        {/* Handles */}
        <path
          d="M17 16 C8 16, 8 30, 18 31"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M47 16 C56 16, 56 30, 46 31"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Cup Body */}
        <path
          d="M16 11 H48 L45 29 C44 37, 38 42, 32 42 C26 42, 20 37, 19 29 Z"
          fill={`url(#${gradId})`}
        />
        {/* Rim Highlight */}
        <rect x="14" y="9" width="36" height="4" rx="2" fill={palette.rim} />
        {/* Stem & Base */}
        <rect x="29" y="42" width="6" height="8" fill={palette.cupDark} />
        <path d="M22 50 H42 L44 55 H20 Z" fill={`url(#${gradId})`} />
        <rect x="18" y="55" width="28" height="4" rx="1.5" fill={palette.cupDark} />
        {/* Star on 1st Place */}
        {variant === "gold" && (
          <path
            d="M32 18 L34.2 23.2 L39.8 23.7 L35.5 27.3 L36.8 32.8 L32 29.8 L27.2 32.8 L28.5 27.3 L24.2 23.7 L29.8 23.2 Z"
            fill={palette.star}
            opacity="0.92"
          />
        )}
      </svg>

      {/* Right Laurel Wreath */}
      <svg
        viewBox="0 0 40 52"
        className="h-11 w-8 -ml-1.5 opacity-95"
        aria-hidden="true"
      >
        <path
          d="M8 46 C22 42, 30 28, 26 8"
          fill="none"
          stroke={palette.laurel}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {[
          [27, 12, 35],
          [29, 19, 25],
          [29, 26, 15],
          [26, 33, 0],
          [21, 39, -20],
          [14, 44, -38],
        ].map(([cx, cy, rot], idx) => (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx="4.5"
            ry="2.2"
            transform={`rotate(${rot} ${cx} ${cy})`}
            fill={palette.laurel}
          />
        ))}
      </svg>
    </div>
  );
}

export function TrophyPodiumBanner({
  prizes,
  prizesConfirmed,
  ctaHref = "/prizes",
  showCta = false,
}: {
  prizes: PrizeTier[];
  prizesConfirmed: boolean;
  ctaHref?: string;
  showCta?: boolean;
}) {
  const first = prizes.find((p) => p.rank === 1) ?? {
    rank: 1,
    place: "1st Prize",
    amount: "₹1,00,000",
    benefits: [],
    statusLabel: prizesConfirmed ? "Confirmed" : "Proposed",
  };
  const second = prizes.find((p) => p.rank === 2) ?? {
    rank: 2,
    place: "2nd Prize",
    amount: "₹50,000",
    benefits: [],
    statusLabel: prizesConfirmed ? "Confirmed" : "Proposed",
  };
  const third = prizes.find((p) => p.rank === 3) ?? {
    rank: 3,
    place: "3rd Prize",
    amount: "₹25,000",
    benefits: [],
    statusLabel: prizesConfirmed ? "Confirmed" : "Proposed",
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#04122d] via-[#082252] to-[#04122d] py-12 text-white">
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.16),transparent_70%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[radial-gradient(ellipse_at_bottom,rgba(251,191,36,0.18),transparent_65%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Build boldly. Aim higher.
          </h2>
          <div className="mx-auto mt-2.5 flex max-w-md items-center justify-center gap-3 text-xs font-medium text-sky-200/85">
            <span className="h-px flex-1 bg-sky-300/30" />
            <span>
              {prizesConfirmed
                ? "Confirmed prize pool • Megathon @ CIT"
                : "Illustrative prize pool • Subject to confirmation"}
            </span>
            <span className="h-px flex-1 bg-sky-300/30" />
          </div>
        </div>

        {/* 2nd (left) — 1st (center elevated) — 3rd (right) */}
        <div className="mt-12 grid items-end gap-5 md:grid-cols-3">
          {/* 2nd Prize */}
          <div className="order-2 md:order-1">
            <div className="relative rounded-2xl border border-sky-300/70 bg-gradient-to-b from-[#102b5c]/80 to-[#08193b]/90 px-6 pb-7 pt-10 text-center shadow-[0_12px_32px_rgba(56,189,248,0.18)] backdrop-blur-md">
              <div className="absolute -top-7 left-1/2 -translate-x-1/2">
                <TrophySvg variant="silver" />
              </div>
              <div className="mt-2 text-sm font-bold tracking-wide text-slate-200">
                {second.place || "2nd Prize"}
              </div>
              <div className="mt-1 font-mono-tech text-3xl font-extrabold tracking-tight text-white">
                {second.amount}
              </div>
              <div
                className="pointer-events-none absolute inset-x-6 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-sky-300 to-transparent opacity-80"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* 1st Prize (Elevated Center) */}
          <div className="order-1 md:order-2">
            <div className="relative rounded-2xl border-2 border-amber-400/90 bg-gradient-to-b from-[#18315f]/85 via-[#0f2247]/90 to-[#0a1733]/95 px-6 pb-8 pt-12 text-center shadow-[0_0_38px_rgba(251,191,36,0.28)] backdrop-blur-md md:-translate-y-2">
              <div className="absolute -top-9 left-1/2 -translate-x-1/2">
                <TrophySvg variant="gold" />
              </div>
              <div className="mt-2 text-base font-bold tracking-wide text-amber-100">
                {first.place || "1st Prize"}
              </div>
              <div className="mt-1 font-mono-tech text-4xl font-extrabold tracking-tight text-amber-400">
                {first.amount}
              </div>
              <div
                className="pointer-events-none absolute inset-x-4 bottom-0 h-1 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-90 blur-[1px]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* 3rd Prize */}
          <div className="order-3">
            <div className="relative rounded-2xl border border-amber-600/75 bg-gradient-to-b from-[#132952]/80 to-[#08193b]/90 px-6 pb-7 pt-10 text-center shadow-[0_12px_30px_rgba(217,119,6,0.16)] backdrop-blur-md">
              <div className="absolute -top-7 left-1/2 -translate-x-1/2">
                <TrophySvg variant="bronze" />
              </div>
              <div className="mt-2 text-sm font-bold tracking-wide text-amber-100/90">
                {third.place || "3rd Prize"}
              </div>
              <div className="mt-1 font-mono-tech text-3xl font-extrabold tracking-tight text-white">
                {third.amount}
              </div>
              <div
                className="pointer-events-none absolute inset-x-6 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-80"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {showCta && (
          <div className="mt-8 text-center">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-300/40 bg-white/10 px-5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              View Full Prize Breakdown &amp; Benefits →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
