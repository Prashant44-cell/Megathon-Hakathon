import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notificationPreferences, studentProfiles, users } from "@/db/schema";
import {
  assertSameOrigin,
  buildSessionCookieHeader,
  createSessionForUser,
  generateRegistrationCode,
  generateSaltHex,
  hashPassword,
} from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/bootstrap";
import { getEventConfig } from "@/lib/server-data";
import { registerSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    await ensureDatabaseReady();
    const config = await getEventConfig();
    if (config.datesConfirmed && config.registrationCloseAt) {
      const closeAt = new Date(config.registrationCloseAt);
      if (!Number.isNaN(closeAt.getTime()) && Date.now() > closeAt.getTime()) {
        return Response.json(
          { error: "Registration has closed for this edition." },
          { status: 400 }
        );
      }
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
      return Response.json({ error: firstIssue }, { status: 400 });
    }

    const data = parsed.data;
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existing.length > 0) {
      return Response.json(
        { error: "An account with this email is already registered." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const salt = generateSaltHex();
    const passwordHash = await hashPassword(data.password, salt);
    const now = new Date().toISOString();
    const registrationCode = generateRegistrationCode();

    await db.batch([
      db.insert(users).values({
        id,
        email: data.email,
        passwordHash,
        passwordSalt: salt,
        role: "student",
        fullName: data.fullName,
        college: data.college,
        department: data.department,
        yearOfStudy: data.yearOfStudy,
        phone: data.phone,
        registrationCode,
        acceptedRulesAt: now,
        createdAt: now,
      }),
      db.insert(studentProfiles).values({
        userId: id,
        degree: "B.E. / B.Tech",
        graduationYear: 2028,
        skillsJson: "[]",
        interestsJson: "[]",
        preferredDomainsJson: "[]",
        experienceLevel: "Intermediate",
        preferredTypesJson: "[]",
        preferredMode: "Any",
        preferredLocation: "Chennai / Online",
        portfolioUrl: "",
        githubUrl: "",
        resumeFileId: null,
        profileCompleted: false,
        updatedAt: now,
      }),
      db.insert(notificationPreferences).values({
        userId: id,
        emailEnabled: false,
        digestFrequency: "instant",
        notifyNewMatches: true,
        notifyDeadlines: true,
        notifyFacultyRecs: true,
        notifySavedUpdates: true,
        reminderDaysBefore: 3,
        updatedAt: now,
      }),
    ]);

    const signedCookie = await createSessionForUser(id);
    const isHttps = new URL(req.url).protocol === "https:";

    return Response.json(
      {
        ok: true,
        user: {
          id,
          email: data.email,
          role: "student",
          fullName: data.fullName,
          college: data.college,
          department: data.department,
          yearOfStudy: data.yearOfStudy,
          phone: data.phone,
          registrationCode,
          acceptedRulesAt: now,
          createdAt: now,
        },
      },
      {
        status: 201,
        headers: {
          "Set-Cookie": buildSessionCookieHeader(signedCookie, isHttps),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    console.error("Register error:", err);
    return Response.json(
      { error: "Registration could not be completed. Please try again." },
      { status: 500 }
    );
  }
}
