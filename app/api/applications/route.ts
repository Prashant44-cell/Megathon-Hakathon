import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { applications, notifications, opportunities } from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import { getEnrichedOpportunities } from "@/lib/server-data";
import { applicationUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  const all = await getEnrichedOpportunities(user, true);
  return Response.json(
    { items: all.filter((o) => Boolean(o.userApplication)) },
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
        { error: "Please sign in to save or track opportunities." },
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
    const action = (rawBody as { action?: string })?.action;

    if (action === "remove") {
      const oppId = String(
        (rawBody as { opportunityId?: string }).opportunityId ?? ""
      );
      await db
        .delete(applications)
        .where(
          and(
            eq(applications.userId, user.id),
            eq(applications.opportunityId, oppId)
          )
        );
      return Response.json({ ok: true });
    }

    const parsed = applicationUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid tracker data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const opp = await db
      .select({ id: opportunities.id })
      .from(opportunities)
      .where(eq(opportunities.id, d.opportunityId))
      .limit(1);
    if (!opp[0]) {
      return Response.json(
        { error: "Opportunity not found." },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    const appliedAt =
      d.appliedAt ??
      (["Applied", "Shortlisted", "Participating", "Completed"].includes(
        d.status
      )
        ? now
        : null);

    await db
      .insert(applications)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        opportunityId: d.opportunityId,
        status: d.status,
        verificationType: "self_reported",
        notes: d.notes,
        appliedAt,
        projectUrl: d.projectUrl,
        outcomeSummary: d.outcomeSummary,
        certificateFileId: d.certificateFileId ?? null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [applications.userId, applications.opportunityId],
        set: {
          status: d.status,
          notes: d.notes,
          ...(appliedAt ? { appliedAt } : {}),
          projectUrl: d.projectUrl,
          outcomeSummary: d.outcomeSummary,
          ...(d.certificateFileId !== undefined
            ? { certificateFileId: d.certificateFileId }
            : {}),
          updatedAt: now,
        },
      });

    if (d.status === "Withdrawn" || d.status === "Closed") {
      await db
        .update(notifications)
        .set({ isObsolete: true })
        .where(
          and(
            eq(notifications.userId, user.id),
            eq(notifications.opportunityId, d.opportunityId),
            eq(notifications.type, "deadline_reminder")
          )
        );
    }

    return Response.json({ ok: true, status: d.status });
  } catch (err) {
    console.error("Applications POST error:", err);
    return Response.json(
      { error: "Unable to update application status." },
      { status: 500 }
    );
  }
}
