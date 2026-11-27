import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  challenges,
  submissions,
  teamMembers,
  teams,
} from "@/db/schema";
import {
  assertSameOrigin,
  generateInviteCode,
  getCurrentUserFromRequest,
} from "@/lib/auth";
import { getEventConfig, getParticipantDashboardData } from "@/lib/server-data";
import {
  assignLeaderSchema,
  createTeamSchema,
  joinTeamSchema,
  leaveTeamSchema,
  selectChallengeSchema,
} from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  const data = await getParticipantDashboardData(user);
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json(
        { error: "Please sign in to manage your team." },
        { status: 401 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const db = getDb();
    const config = await getEventConfig();
    const action = (rawBody as { action?: string })?.action;

    const existingMember = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.userId, user.id))
      .limit(1);

    if (action === "create") {
      const parsed = createTeamSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid team details." },
          { status: 400 }
        );
      }
      if (existingMember.length > 0) {
        return Response.json(
          { error: "You already belong to a team. Leave your current team first." },
          { status: 400 }
        );
      }
      if (config.datesConfirmed && config.registrationCloseAt) {
        const closeAt = new Date(config.registrationCloseAt);
        if (!Number.isNaN(closeAt.getTime()) && Date.now() > closeAt.getTime()) {
          return Response.json(
            { error: "Team creation is closed after the registration deadline." },
            { status: 400 }
          );
        }
      }

      let validChallengeId: string | null = null;
      if (parsed.data.challengeId) {
        const ch = await db
          .select({ id: challenges.id })
          .from(challenges)
          .where(
            and(
              eq(challenges.id, parsed.data.challengeId),
              eq(challenges.isActive, true)
            )
          )
          .limit(1);
        if (!ch[0]) {
          return Response.json(
            { error: "Selected challenge is unavailable." },
            { status: 400 }
          );
        }
        validChallengeId = ch[0].id;
      }

      const teamId = crypto.randomUUID();
      const inviteCode = generateInviteCode();
      const now = new Date().toISOString();

      await db.batch([
        db.insert(teams).values({
          id: teamId,
          name: parsed.data.name,
          inviteCode,
          leaderUserId: user.id,
          challengeId: validChallengeId,
          shortlistStatus: "registered",
          isDemo: false,
          createdAt: now,
        }),
        db.insert(teamMembers).values({
          id: crypto.randomUUID(),
          teamId,
          userId: user.id,
          joinedAt: now,
        }),
      ]);

      return Response.json({ ok: true, teamId, inviteCode }, { status: 201 });
    }

    if (action === "join") {
      const parsed = joinTeamSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid invite code." },
          { status: 400 }
        );
      }
      if (existingMember.length > 0) {
        return Response.json(
          { error: "You already belong to a team. Leave your current team first." },
          { status: 400 }
        );
      }

      const targetRows = await db
        .select()
        .from(teams)
        .where(eq(teams.inviteCode, parsed.data.inviteCode))
        .limit(1);

      const targetTeam = targetRows[0];
      if (!targetTeam) {
        return Response.json(
          { error: "No team matches that invitation code." },
          { status: 404 }
        );
      }

      const currentMembers = await db
        .select({ id: teamMembers.id })
        .from(teamMembers)
        .where(eq(teamMembers.teamId, targetTeam.id));

      if (currentMembers.length >= config.maxTeamSize) {
        return Response.json(
          {
            error: `This team has already reached the maximum size of ${config.maxTeamSize} members.`,
          },
          { status: 400 }
        );
      }

      const membershipId = crypto.randomUUID();
      await db.insert(teamMembers).values({
        id: membershipId,
        teamId: targetTeam.id,
        userId: user.id,
        joinedAt: new Date().toISOString(),
      });

      // Double-check against concurrent joins exceeding maxTeamSize
      const afterMembers = await db
        .select({ id: teamMembers.id })
        .from(teamMembers)
        .where(eq(teamMembers.teamId, targetTeam.id));
      if (afterMembers.length > config.maxTeamSize) {
        await db.delete(teamMembers).where(eq(teamMembers.id, membershipId));
        return Response.json(
          {
            error: `This team just reached its limit of ${config.maxTeamSize} members.`,
          },
          { status: 409 }
        );
      }

      return Response.json({ ok: true, teamId: targetTeam.id });
    }

    const membership = existingMember[0];
    if (!membership) {
      return Response.json(
        { error: "Create or join a team first." },
        { status: 400 }
      );
    }

    const teamRows = await db
      .select()
      .from(teams)
      .where(eq(teams.id, membership.teamId))
      .limit(1);
    const team = teamRows[0];
    if (!team) {
      return Response.json({ error: "Team record not found." }, { status: 404 });
    }

    if (action === "assignLeader") {
      const parsed = assignLeaderSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Select a valid member." },
          { status: 400 }
        );
      }
      if (team.leaderUserId !== user.id) {
        return Response.json(
          { error: "Only the current Team Leader can assign leadership." },
          { status: 403 }
        );
      }

      const targetMember = await db
        .select()
        .from(teamMembers)
        .where(
          and(
            eq(teamMembers.teamId, team.id),
            eq(teamMembers.userId, parsed.data.newLeaderUserId)
          )
        )
        .limit(1);

      if (!targetMember[0]) {
        return Response.json(
          { error: "Selected user is not a member of your team." },
          { status: 400 }
        );
      }

      await db
        .update(teams)
        .set({ leaderUserId: parsed.data.newLeaderUserId })
        .where(eq(teams.id, team.id));

      return Response.json({ ok: true });
    }

    if (action === "selectChallenge") {
      const parsed = selectChallengeSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Choose a challenge." },
          { status: 400 }
        );
      }
      if (team.leaderUserId !== user.id) {
        return Response.json(
          { error: "Only the Team Leader can change the team's problem statement." },
          { status: 403 }
        );
      }

      const ch = await db
        .select()
        .from(challenges)
        .where(
          and(
            eq(challenges.id, parsed.data.challengeId),
            eq(challenges.isActive, true)
          )
        )
        .limit(1);
      if (!ch[0]) {
        return Response.json(
          { error: "Challenge not found or inactive." },
          { status: 404 }
        );
      }

      const existingSub = await db
        .select()
        .from(submissions)
        .where(eq(submissions.teamId, team.id))
        .limit(1);
      if (existingSub[0]?.status === "submitted") {
        return Response.json(
          { error: "Cannot switch challenges after final project submission." },
          { status: 400 }
        );
      }

      await db
        .update(teams)
        .set({ challengeId: ch[0].id })
        .where(eq(teams.id, team.id));

      if (existingSub[0]) {
        await db
          .update(submissions)
          .set({ challengeId: ch[0].id, updatedAt: new Date().toISOString() })
          .where(eq(submissions.id, existingSub[0].id));
      }

      return Response.json({ ok: true });
    }

    if (action === "leave") {
      const parsed = leaveTeamSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json({ error: "Invalid request." }, { status: 400 });
      }

      const existingSub = await db
        .select()
        .from(submissions)
        .where(eq(submissions.teamId, team.id))
        .limit(1);
      if (existingSub[0]?.status === "submitted") {
        return Response.json(
          { error: "Cannot leave a team after its final project is submitted." },
          { status: 400 }
        );
      }

      const members = await db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.teamId, team.id));

      if (team.leaderUserId === user.id && members.length > 1) {
        return Response.json(
          {
            error:
              "Assign another teammate as Team Leader before leaving the team.",
          },
          { status: 400 }
        );
      }

      if (members.length <= 1) {
        await db.batch([
          db.delete(submissions).where(eq(submissions.teamId, team.id)),
          db.delete(teamMembers).where(eq(teamMembers.teamId, team.id)),
          db.delete(teams).where(eq(teams.id, team.id)),
        ]);
      } else {
        await db
          .delete(teamMembers)
          .where(
            and(eq(teamMembers.teamId, team.id), eq(teamMembers.userId, user.id))
          );
      }

      return Response.json({ ok: true });
    }

    return Response.json({ error: "Unsupported team action." }, { status: 400 });
  } catch (err) {
    console.error("Teams API error:", err);
    return Response.json(
      { error: "Team update failed. Please try again." },
      { status: 500 }
    );
  }
}
