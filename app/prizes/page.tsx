import Link from "next/link";
import { Award, CheckCircle2, Medal, Sparkles, Trophy } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { TrophyPodiumBanner } from "@/components/trophy-podium-banner";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function PrizesPage() {
  const config = await getEventConfig();

  const first = config.prizes.find((p) => p.rank === 1) ?? config.prizes[0];
  const second = config.prizes.find((p) => p.rank === 2) ?? config.prizes[1];
  const third = config.prizes.find((p) => p.rank === 3) ?? config.prizes[2];
  const extras = config.prizes.filter((p) => p.rank > 3);

  const podium = [
    { tier: first, accent: "border-amber-300 bg-gradient-to-b from-amber-50/70 to-white", iconBg: "bg-amber-100 text-amber-800", icon: Trophy },
    { tier: second, accent: "border-slate-300 bg-gradient-to-b from-slate-50 to-white", iconBg: "bg-slate-200 text-slate-800", icon: Medal },
    { tier: third, accent: "border-orange-300 bg-gradient-to-b from-orange-50/70 to-white", iconBg: "bg-orange-100 text-orange-800", icon: Award },
  ].filter((item) => Boolean(item.tier));

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
              PRIZES, HONORS & BENEFITS
            </span>
            <StatusBadge
              variant={config.prizesConfirmed ? "confirmed" : "proposed"}
            >
              {config.prizesConfirmed
                ? "Confirmed Prize Pool"
                : "Proposed / Unconfirmed Figures"}
            </StatusBadge>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Awards & Recognition
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            {config.prizesConfirmed
              ? "Official confirmed prize breakdown and winner benefits published by the Megathon organizing committee."
              : "All monetary amounts and benefits below are configurable placeholders marked Proposed. They do not represent a confirmed prize commitment until verified by organizers in the Admin Console."}
          </p>
        </div>
      </section>

      <TrophyPodiumBanner
        prizes={config.prizes}
        prizesConfirmed={config.prizesConfirmed}
      />

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
        {/* Top 3 Separate Cards */}
        <div className="grid gap-6 lg:grid-cols-3">
          {podium.map(({ tier, accent, iconBg, icon: Icon }) => (
            <article
              key={tier.rank}
              className={`flex flex-col justify-between rounded-2xl border-2 p-7 shadow-xs ${accent}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <StatusBadge
                    variant={
                      tier.statusLabel === "Confirmed"
                        ? "confirmed"
                        : "proposed"
                    }
                  >
                    {tier.statusLabel}
                  </StatusBadge>
                </div>

                <div className="mt-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#5c708a]">
                  Rank #{tier.rank}
                </div>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#091e3a]">
                  {tier.place}
                </h2>
                <div className="mt-4 font-mono-tech text-3xl font-extrabold text-[#1246b5]">
                  {tier.amount}
                </div>
                <p className="mt-1 text-xs font-medium text-[#5c708a]">
                  {config.prizesConfirmed
                    ? "Confirmed award allocation"
                    : "Proposed award figure (configurable)"}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#d7e1ef] pt-5 text-sm text-[#3e526b]">
                  {tier.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1246b5]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4">
                <Link
                  href="/register"
                  className="block w-full rounded-xl border border-[#b6c6de] bg-white py-2.5 text-center text-sm font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  Participate for Rank #{tier.rank}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Extra Track Awards if configured */}
        {extras.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {extras.map((tier) => (
              <div
                key={tier.rank}
                className="rounded-2xl border border-[#d7e1ef] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[#091e3a]">
                    {tier.place}
                  </h3>
                  <StatusBadge
                    variant={
                      tier.statusLabel === "Confirmed"
                        ? "confirmed"
                        : "proposed"
                    }
                  >
                    {tier.statusLabel}
                  </StatusBadge>
                </div>
                <div className="mt-2 font-mono-tech text-xl font-bold text-[#1246b5]">
                  {tier.amount}
                </div>
                <ul className="mt-3 space-y-1 text-xs text-[#3e526b]">
                  {tier.benefits.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Sponsors / Partners transparency */}
        <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
                <Sparkles className="h-5 w-5 text-[#1246b5]" />
                Sponsors & Industry Partners
              </h2>
              <p className="mt-1 text-sm text-[#3e526b]">
                Sponsor commitments are listed only when explicitly entered and
                confirmed by event organizers.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {config.sponsors.length > 0 ? (
              config.sponsors.map((sp, i) => (
                <div
                  key={`${sp.name}-${i}`}
                  className="flex items-center justify-between rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4"
                >
                  <div>
                    <div className="text-sm font-bold text-[#091e3a]">
                      {sp.name}
                    </div>
                    <div className="text-xs text-[#5c708a]">{sp.tier}</div>
                  </div>
                  <StatusBadge
                    variant={
                      sp.status === "Confirmed" ? "confirmed" : "proposed"
                    }
                  >
                    {sp.status}
                  </StatusBadge>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-4 text-sm text-[#5c708a]">
                Sponsor partnerships: To be announced.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
