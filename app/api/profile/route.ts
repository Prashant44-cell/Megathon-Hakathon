import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  notificationPreferences,
  studentProfiles,
  users,
} from "@/db/schema";
import { assertSameOrigin, getCurrentUserFromRequest } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/server-data";
import { studentProfileSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }
  const data = await getStudentDashboardData(user);
  return Response.json(
    {
      user: data.user,
      profile: data.profile,
      matchableProfile: data.matchableProfile,
      profileCompleted: data.profileCompleted,
      preferences: data.preferences,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const user = await getCurrentUserFromRequest(req);
    if (!user) {
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = studentProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const now = new Date().toISOString();
    const db = getDb();
    const resumeFileId =
      typeof (rawBody as { resumeFileId?: unknown })?.resumeFileId === "string"
        ? ((rawBody as { resumeFileId: string }).resumeFileId || null)
        : undefined;

    await db.batch([
      db
        .update(users)
        .set({
          fullName: d.fullName,
          college: d.college,
          department: d.department,
          yearOfStudy: d.yearOfStudy,
          phone: d.phone,
        })
        .where(eq(users.id, user.id)),
      db
        .insert(studentProfiles)
        .values({
          userId: user.id,
          degree: d.degree,
          graduationYear: d.graduationYear,
          skillsJson: JSON.stringify(d.skills),
          interestsJson: JSON.stringify(d.interests),
          preferredDomainsJson: JSON.stringify(d.preferredDomains),
          experienceLevel: d.experienceLevel,
          preferredTypesJson: JSON.stringify(d.preferredTypes),
          preferredMode: d.preferredMode,
          preferredLocation: d.preferredLocation,
          portfolioUrl: d.portfolioUrl,
          githubUrl: d.githubUrl,
          resumeFileId: resumeFileId ?? null,
          profileCompleted: d.skills.length > 0 && d.interests.length > 0,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            degree: d.degree,
            graduationYear: d.graduationYear,
            skillsJson: JSON.stringify(d.skills),
            interestsJson: JSON.stringify(d.interests),
            preferredDomainsJson: JSON.stringify(d.preferredDomains),
            experienceLevel: d.experienceLevel,
            preferredTypesJson: JSON.stringify(d.preferredTypes),
            preferredMode: d.preferredMode,
            preferredLocation: d.preferredLocation,
            portfolioUrl: d.portfolioUrl,
            githubUrl: d.githubUrl,
            ...(resumeFileId !== undefined ? { resumeFileId } : {}),
            profileCompleted: d.skills.length > 0 && d.interests.length > 0,
            updatedAt: now,
          },
        }),
      db
        .insert(notificationPreferences)
        .values({
          userId: user.id,
          emailEnabled: false,
          digestFrequency: "instant",
          notifyNewMatches: true,
          notifyDeadlines: true,
          notifyFacultyRecs: true,
          notifySavedUpdates: true,
          reminderDaysBefore: 3,
          updatedAt: now,
        })
        .onConflictDoNothing(),
    ]);

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Profile PUT error:", err);
    return Response.json(
      { error: "Unable to save student profile." },
      { status: 500 }
    );
  }
}
