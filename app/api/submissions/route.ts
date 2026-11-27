import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  challenges,
  submissions,
  teamMembers,
  teams,
  uploadedFiles,
} from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import {
  getEventConfig,
  getParticipantDashboardData,
} from "@/lib/server-data";
import { isValidHttpsUrl, submissionSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  const data = await getParticipantDashboardData(user);
  return Response.json(
    {
      team: data.team,
      submission: data.submission,
      challenges: data.challenges,
      config: data.config,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json(
        { error: "Please sign in to submit your project." },
        { status: 401 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = submissionSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission input." },
        { status: 400 }
      );
    }

    const db = getDb();
    const config = await getEventConfig();

    const memberRow = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.userId, user.id))
      .limit(1);

    if (!memberRow[0]) {
      return Response.json(
        { error: "Create or join a team before submitting a project." },
        { status: 400 }
      );
    }

    const teamRows = await db
      .select()
      .from(teams)
      .where(eq(teams.id, memberRow[0].teamId))
      .limit(1);
    const team = teamRows[0];
    if (!team) {
      return Response.json({ error: "Team not found." }, { status: 404 });
    }

    const allMembers = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.teamId, team.id));

    if (config.datesConfirmed && config.submissionDeadlineAt) {
      const deadline = new Date(config.submissionDeadlineAt);
      if (!Number.isNaN(deadline.getTime()) && Date.now() > deadline.getTime()) {
        return Response.json(
          { error: "The project submission deadline has passed." },
          { status: 400 }
        );
      }
    }

    const existingSubRows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.teamId, team.id))
      .limit(1);
    const existingSub = existingSubRows[0];

    if (existingSub?.status === "submitted") {
      return Response.json(
        {
          error:
            "This project has already been locked as a final submission. Contact an organizer if it needs reopening.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const challengeRows = await db
      .select()
      .from(challenges)
      .where(
        and(eq(challenges.id, data.challengeId), eq(challenges.isActive, true))
      )
      .limit(1);
    if (!challengeRows[0]) {
      return Response.json(
        { error: "Selected problem statement is not active." },
        { status: 400 }
      );
    }

    let verifiedFileId: string | null = null;
    if (data.presentationFileId) {
      const fileRows = await db
        .select()
        .from(uploadedFiles)
        .where(
          and(
            eq(uploadedFiles.id, data.presentationFileId),
            eq(uploadedFiles.teamId, team.id)
          )
        )
        .limit(1);
      if (!fileRows[0]) {
        return Response.json(
          { error: "Uploaded presentation file was not found for your team." },
          { status: 400 }
        );
      }
      verifiedFileId = fileRows[0].id;
    }

    if (data.mode === "submitted") {
      if (team.leaderUserId !== user.id) {
        return Response.json(
          {
            error:
              "Only your Team Leader can lock the final submission. You can save drafts anytime.",
          },
          { status: 403 }
        );
      }

      if (
        allMembers.length < config.minTeamSize ||
        allMembers.length > config.maxTeamSize
      ) {
        return Response.json(
          {
            error: `Your team currently has ${allMembers.length} member(s). Final submission requires ${config.minTeamSize} to ${config.maxTeamSize} members.`,
          },
          { status: 400 }
        );
      }

      if (data.techStack.length === 0) {
        return Response.json(
          { error: "Add at least one technology in your technology stack." },
          { status: 400 }
        );
      }

      if (!isValidHttpsUrl(data.repoUrl)) {
        return Response.json(
          { error: "A valid https:// repository URL is required for final submission." },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    const values = {
      teamId: team.id,
      challengeId: data.challengeId,
      title: data.title,
      description: data.description,
      techStackJson: JSON.stringify(data.techStack),
      repoUrl: data.repoUrl,
      demoUrl: data.demoUrl,
      presentationFileId: verifiedFileId,
      status: data.mode,
      submittedAt: data.mode === "submitted" ? now : null,
      updatedAt: now,
      isDemo: team.isDemo,
    };

    const submissionId = existingSub?.id ?? crypto.randomUUID();

    await db.batch([
      db
        .update(teams)
        .set({ challengeId: data.challengeId })
        .where(eq(teams.id, team.id)),
      db
        .insert(submissions)
        .values({
          id: submissionId,
          ...values,
        })
        .onConflictDoUpdate({
          target: submissions.teamId,
          set: values,
        }),
    ]);

    return Response.json({
      ok: true,
      submissionId,
      status: data.mode,
    });
  } catch (err) {
    console.error("Submissions API error:", err);
    return Response.json(
      { error: "Unable to save project submission." },
      { status: 500 }
    );
  }
}
