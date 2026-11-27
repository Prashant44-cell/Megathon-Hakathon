import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";
import { CountdownTimer } from "@/components/countdown-timer";
import { ParticipantDashboard } from "@/components/participant-dashboard";
import { StatusBadge } from "@/components/status-badge";
import { PreviousHackathonsSection } from "@/components/previous-hackathons";
import { TrophyPodiumBanner } from "@/components/trophy-podium-banner";
import { getCurrentUserFromRequest } from "@/lib/auth";
import {
  getParticipantDashboardData,
  getPublicPlatformData,
} from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function HostedEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ join?: string; selectChallenge?: string }>;
}) {
  const [user, params, publicData] = await Promise.all([
    getCurrentUserFromRequest(),
    searchParams,
    getPublicPlatformData(),
  ]);

  const { config, challenges } = publicData;
  const countdownTarget =
    config.submissionDeadlineAt ||
    config.registrationCloseAt ||
    config.finaleDateAt;

  const participantData = user
    ? await getParticipantDashboardData(user)
    : null;

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="confirmed">
                  CIT-Hosted Internal Event
                </StatusBadge>
                <StatusBadge
                  variant={config.prizesConfirmed ? "confirmed" : "proposed"}
                >
                  {config.prizesConfirmed
                    ? "Prizes Confirmed"
                    : "Prizes Proposed"}
                </StatusBadge>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-[#091e3a] sm:text-4xl">
                {config.eventName} — {config.editionLabel}
              </h1>
              <p className="text-sm leading-relaxed text-[#3e526b]">
                Internal CIT hackathon workflow: form teams of{" "}
                {config.minTeamSize}–{config.maxTeamSize} members with invite
                codes, choose a problem statement, submit drafts and final
                projects, and follow rubric evaluations.
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#091e3a]">
                <MapPin className="h-4 w-4 text-[#1246b5]" />
                <span>{config.venueName}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/challenges"
                  className="rounded-xl border border-[#b6c6de] bg-white px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  Problem Statements ({challenges.length})
                </Link>
                <Link
                  href="/timeline"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#b6c6de] bg-white px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-[#1246b5]" />
                  Timeline
                </Link>
                <Link
                  href="/prizes"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#b6c6de] bg-white px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  1st / 2nd / 3rd Prizes
                </Link>
                <Link
                  href="/results"
                  className="rounded-xl border border-[#b6c6de] bg-white px-4 py-2 text-xs font-bold text-[#091e3a] hover:bg-[#f1f5fb]"
                >
                  Results
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CountdownTimer
                datesConfirmed={config.datesConfirmed}
                targetIso={countdownTarget}
                targetLabel="CIT-Hosted Submission Countdown"
              />
            </div>
          </div>
        </div>
      </section>

      <TrophyPodiumBanner
        prizes={config.prizes}
        prizesConfirmed={config.prizesConfirmed}
        showCta
      />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {participantData ? (
          <ParticipantDashboard
            initialData={participantData}
            initialJoinCode={params.join ?? ""}
            initialChallengeId={params.selectChallenge ?? ""}
          />
        ) : (
          <div className="rounded-2xl border border-[#d7e1ef] bg-white p-10 text-center">
            <h2 className="font-display text-2xl font-bold text-[#091e3a]">
              Sign in or Register to Join CIT-Hosted Events
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#3e526b]">
              Create a student account to form a team with invite codes, select
              a challenge track, and submit your prototype.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1246b5] px-5 py-3 text-sm font-bold text-white"
              >
                Register Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-[#b6c6de] px-5 py-3 text-sm font-bold text-[#091e3a]"
              >
                Log in
              </Link>
            </div>
          </div>
        )}
      </section>

      <PreviousHackathonsSection />
    </main>
  );
}
