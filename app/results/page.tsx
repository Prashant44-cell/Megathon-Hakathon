import Link from "next/link";
import { Award, FlaskConical, Medal, ShieldCheck, Trophy } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { getPublicPlatformData } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const { config, officialResults, demoResults } = await getPublicPlatformData();
  const hasOfficial = config.resultsPublished && officialResults.length > 0;

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
              WINNERS & PROJECT SHOWCASE
            </span>
            <StatusBadge variant={hasOfficial ? "confirmed" : "tba"}>
              {hasOfficial
                ? "Official Results Published"
                : "Official Results Pending"}
            </StatusBadge>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Megathon Results & Showcase
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            Rankings, verified jury scores, and standout project showcases
            published by the organizing committee.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
        {hasOfficial ? (
          <div className="space-y-8">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              Official results published by the Megathon Organizer Console.
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {officialResults.slice(0, 3).map((res) => (
                <article
                  key={res.id}
                  className="rounded-2xl border-2 border-[#1246b5]/25 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                      {res.rank === 1 ? (
                        <Trophy className="h-5 w-5" />
                      ) : res.rank === 2 ? (
                        <Medal className="h-5 w-5" />
                      ) : (
                        <Award className="h-5 w-5" />
                      )}
                    </span>
                    <span className="font-mono-tech rounded-full bg-[#091e3a] px-3 py-1 text-xs font-bold text-white">
                      {res.finalScore} / 100
                    </span>
                  </div>
                  <div className="mt-4 text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                    Rank #{res.rank} · {res.awardTitle}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#091e3a]">
                    {res.projectTitle}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#5c708a]">
                    Team: {res.teamName} · Track: {res.challengeTitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
                    {res.summary}
                  </p>
                </article>
              ))}
            </div>

            {officialResults.length > 3 && (
              <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#d7e1ef] bg-[#f8fafd] text-xs uppercase text-[#5c708a]">
                    <tr>
                      <th className="px-5 py-3">Rank</th>
                      <th className="px-5 py-3">Team</th>
                      <th className="px-5 py-3">Project</th>
                      <th className="px-5 py-3">Challenge</th>
                      <th className="px-5 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d7e1ef]">
                    {officialResults.map((res) => (
                      <tr key={res.id}>
                        <td className="px-5 py-3 font-mono-tech font-bold">
                          #{res.rank}
                        </td>
                        <td className="px-5 py-3 font-semibold text-[#091e3a]">
                          {res.teamName}
                        </td>
                        <td className="px-5 py-3 text-[#3e526b]">
                          {res.projectTitle}
                        </td>
                        <td className="px-5 py-3 text-xs text-[#5c708a]">
                          {res.challengeTitle}
                        </td>
                        <td className="px-5 py-3 text-right font-mono-tech font-bold text-[#1246b5]">
                          {res.finalScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="grid items-center gap-8 rounded-2xl border border-[#d7e1ef] bg-white p-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <StatusBadge variant="tba">
                Official Results Not Yet Published
              </StatusBadge>
              <h2 className="font-display text-3xl font-extrabold text-[#091e3a]">
                Official winners will appear here once judging concludes.
              </h2>
              <p className="text-sm leading-relaxed text-[#3e526b]">
                Organizers aggregate finalized rubric evaluations and publish
                verified 1st, 2nd, and 3rd place rankings from the Admin
                Console. Until official publication is triggered, no unofficial
                winner claims are displayed.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/challenges"
                  className="rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
                >
                  Explore Challenges
                </Link>
                <Link
                  href="/judge"
                  className="rounded-xl border border-[#b6c6de] px-5 py-2.5 text-sm font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  Judging Portal
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-[#d7e1ef] lg:col-span-5">
              <img
                src="/images/cit-auditorium-real.jpg"
                alt="Shri. Parthasarathy Auditorium stage at Chennai Institute of Technology"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="bg-[#f8fafd] px-4 py-2 text-xs text-[#5c708a]">
                Shri. Parthasarathy Auditorium · CIT Kundrathur (citchennai.edu.in)
              </div>
            </div>
          </div>
        )}

        {/* Illustrative Demo Showcase (Clearly separated from official results) */}
        {!hasOfficial && demoResults.length > 0 && (
          <div className="space-y-4 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/60 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-sky-800" />
                <h2 className="font-display text-xl font-bold text-[#091e3a]">
                  Illustrative Demo Showcase Preview
                </h2>
              </div>
              <StatusBadge variant="demo">
                Sample Demo Data — Not Official Winners
              </StatusBadge>
            </div>
            <p className="text-xs leading-relaxed text-sky-950/80">
              This preview demonstrates the podium and project showcase layout
              using seeded demo data. Organizers can toggle demo preview
              visibility or publish official results from the Admin Console.
            </p>

            <div className="grid gap-4 md:grid-cols-3">
              {demoResults.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-sky-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-sky-800">
                      DEMO RANK #{item.rank}
                    </span>
                    <span className="font-mono-tech rounded bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-900">
                      {item.finalScore} / 100
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#091e3a]">
                    {item.projectTitle}
                  </h3>
                  <div className="mt-1 text-xs font-semibold text-[#5c708a]">
                    {item.teamName}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#3e526b]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
