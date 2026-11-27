import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  applications,
  facultyRecommendations,
  opportunities,
  users,
} from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import { dispatchNotification } from "@/lib/notifications";
import { getFacultyDashboardData } from "@/lib/server-data";
import { facultyRecommendationSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "faculty" && user.role !== "admin") {
    return Response.json(
      { error: "Faculty or administrator privileges required." },
      { status: 403 }
    );
  }

  const data = await getFacultyDashboardData(user);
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
    if (user.role !== "faculty" && user.role !== "admin") {
      return Response.json(
        { error: "Faculty or administrator privileges required." },
        { status: 403 }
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

    if (action === "recommend") {
      const parsed = facultyRecommendationSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid recommendation." },
          { status: 400 }
        );
      }

      const d = parsed.data;
      const oppRows = await db
        .select()
        .from(opportunities)
        .where(eq(opportunities.id, d.opportunityId))
        .limit(1);
      const opp = oppRows[0];
      if (!opp) {
        return Response.json(
          { error: "Opportunity not found." },
          { status: 404 }
        );
      }

      const recId = crypto.randomUUID();
      const now = new Date().toISOString();

      await db.insert(facultyRecommendations).values({
        id: recId,
        facultyUserId: user.id,
        opportunityId: d.opportunityId,
        targetType: d.targetType,
        targetUserId: d.targetUserId ?? null,
        targetDepartment: d.targetDepartment ?? null,
        targetYear: d.targetYear ?? null,
        note: d.note,
        guidance: d.guidance,
        createdAt: now,
      });

      // Notify authorized matching students
      const facultyData = await getFacultyDashboardData(user);
      const recipients = facultyData.students.filter((st) => {
        if (d.targetType === "student") return st.id === d.targetUserId;
        const deptOk =
          !d.targetDepartment ||
          d.targetDepartment === "ALL" ||
          st.department
            .toLowerCase()
            .includes(d.targetDepartment.toLowerCase()) ||
          d.targetDepartment
            .toLowerCase()
            .includes(st.department.toLowerCase());
        const yearOk =
          !d.targetYear ||
          d.targetYear === "ALL" ||
          st.yearOfStudy === d.targetYear;
        return deptOk && yearOk;
      });

      for (const st of recipients) {
        await dispatchNotification({
          userId: st.id,
          userEmail: st.email,
          type: "faculty_rec",
          opportunityId: opp.id,
          title: `Faculty Recommendation: ${opp.title}`,
          body: `${user.fullName} recommended this opportunity: ${d.note}${d.guidance ? ` — Guidance: ${d.guidance}` : ""}`,
          actionUrl: `/opportunities/${opp.id}`,
          dedupKey: `faculty_rec:${st.id}:${recId}`,
        });
      }

      return Response.json(
        { ok: true, id: recId, notifiedCount: recipients.length },
        { status: 201 }
      );
    }

    if (action === "verifyOutcome") {
      const applicationId = String(
        (rawBody as { applicationId?: string }).applicationId ?? ""
      );
      const verified = Boolean(
        (rawBody as { verified?: boolean }).verified ?? true
      );
      if (!applicationId) {
        return Response.json(
          { error: "Application ID required." },
          { status: 400 }
        );
      }

      // Ensure faculty only verifies students in their authorized scope
      const facultyData = await getFacultyDashboardData(user);
      const match = facultyData.participation.find(
        (p) => p.applicationId === applicationId
      );
      if (!match) {
        return Response.json(
          { error: "Application not found in your authorized student groups." },
          { status: 403 }
        );
      }

      await db
        .update(applications)
        .set({
          verificationType: verified ? "cit_verified" : "self_reported",
          updatedAt: new Date().toISOString(),
        })
        .where(eq(applications.id, applicationId));

      const stRows = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, match.studentId))
        .limit(1);

      if (verified) {
        await dispatchNotification({
          userId: match.studentId,
          userEmail: stRows[0]?.email,
          type: "cit_event",
          opportunityId: match.opportunityId,
          title: `Participation Verified: ${match.opportunityTitle}`,
          body: `${user.fullName} verified your participation outcome.`,
          actionUrl: "/tracker",
          dedupKey: `verify:${match.studentId}:${applicationId}`,
        });
      }

      return Response.json({ ok: true });
    }

    return Response.json({ error: "Unsupported faculty action." }, { status: 400 });
  } catch (err) {
    console.error("Faculty API error:", err);
    return Response.json(
      { error: "Unable to process faculty action." },
      { status: 500 }
    );
  }
}
