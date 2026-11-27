import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { teamMembers, teams } from "@/db/schema";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getPublicPlatformData } from "@/lib/server-data";
import { ChallengesExplorer } from "@/components/challenges-explorer";

export const dynamic = "force-dynamic";

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ selected?: string }>;
}) {
  const [{ challenges }, user, params] = await Promise.all([
    getPublicPlatformData(),
    getCurrentUserFromRequest(),
    searchParams,
  ]);

  let teamInfo: {
    id: string;
    name: string;
    isLeader: boolean;
    selectedChallengeId: string | null;
  } | null = null;

  if (user) {
    const db = getDb();
    const member = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.userId, user.id))
      .limit(1);
    if (member[0]) {
      const teamRows = await db
        .select()
        .from(teams)
        .where(eq(teams.id, member[0].teamId))
        .limit(1);
      if (teamRows[0]) {
        teamInfo = {
          id: teamRows[0].id,
          name: teamRows[0].name,
          isLeader: teamRows[0].leaderUserId === user.id,
          selectedChallengeId: teamRows[0].challengeId,
        };
      }
    }
  }

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            PROBLEM STATEMENTS & TRACKS
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Megathon Challenges
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            Explore searchable themes and detailed problem statements. Sample
            tracks are explicitly marked as <strong>Sample / Proposed</strong>{" "}
            and can be edited, confirmed, or replaced by organizers from the
            Admin Console.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <ChallengesExplorer
          challenges={challenges}
          initialSelectedId={params.selected}
          user={user}
          teamInfo={teamInfo}
        />
      </section>
    </main>
  );
}
