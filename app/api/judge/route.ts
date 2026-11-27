import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { evaluations, judgeAssignments, submissions } from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import { getEventConfig, getJudgeDashboardData } from "@/lib/server-data";
import { evaluationSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "judge" && user.role !== "admin") {
    return Response.json(
      { error: "Judge or organizer privileges required." },
      { status: 403 }
    );
  }

  const data = await getJudgeDashboardData(user);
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
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }
    if (user.role !== "judge" && user.role !== "admin") {
      return Response.json(
        { error: "Judge or organizer privileges required." },
        { status: 403 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = evaluationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid evaluation data." },
        { status: 400 }
      );
    }

    const db = getDb();
    const config = await getEventConfig();
    const { submissionId, rubricScores, feedback, status } = parsed.data;

    const subRows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, submissionId))
      .limit(1);
    if (!subRows[0]) {
      return Response.json({ error: "Submission not found." }, { status: 404 });
    }

    if (user.role === "judge") {
      const assigned = await db
        .select()
        .from(judgeAssignments)
        .where(
          and(
            eq(judgeAssignments.judgeUserId, user.id),
            eq(judgeAssignments.submissionId, submissionId)
          )
        )
        .limit(1);
      if (!assigned[0]) {
        return Response.json(
          { error: "You are not assigned to evaluate this submission." },
          { status: 403 }
        );
      }
    }

    const existingEval = await db
      .select()
      .from(evaluations)
      .where(
        and(
          eq(evaluations.submissionId, submissionId),
          eq(evaluations.judgeUserId, user.id)
        )
      )
      .limit(1);

    if (existingEval[0]?.status === "final" && user.role !== "admin") {
      return Response.json(
        { error: "This evaluation has been finalized and locked." },
        { status: 400 }
      );
    }

    let totalScore = 0;
    const normalizedScores: Record<string, number> = {};
    for (const criterion of config.rubric) {
      const score = Number(rubricScores[criterion.id] ?? 0);
      if (!Number.isFinite(score) || score < 0 || score > criterion.weight) {
        return Response.json(
          {
            error: `Score for "${criterion.name}" must be between 0 and ${criterion.weight}.`,
          },
          { status: 400 }
        );
      }
      const rounded = Math.round(score);
      normalizedScores[criterion.id] = rounded;
      totalScore += rounded;
    }

    if (status === "final" && feedback.trim().length < 10) {
      return Response.json(
        {
          error:
            "Please include at least 10 characters of constructive feedback before finalizing your evaluation.",
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    await db
      .insert(evaluations)
      .values({
        id: existingEval[0]?.id ?? crypto.randomUUID(),
        submissionId,
        judgeUserId: user.id,
        rubricScoresJson: JSON.stringify(normalizedScores),
        totalScore,
        feedback,
        status,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [evaluations.submissionId, evaluations.judgeUserId],
        set: {
          rubricScoresJson: JSON.stringify(normalizedScores),
          totalScore,
          feedback,
          status,
          updatedAt: now,
        },
      });

    return Response.json({
      ok: true,
      totalScore,
      status,
    });
  } catch (err) {
    console.error("Judge evaluation error:", err);
    return Response.json(
      { error: "Unable to save evaluation." },
      { status: 500 }
    );
  }
}
