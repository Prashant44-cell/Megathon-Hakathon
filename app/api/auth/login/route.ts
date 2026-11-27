import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  assertSameOrigin,
  buildSessionCookieHeader,
  createSessionForUser,
  verifyPassword,
} from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/bootstrap";
import { loginSchema } from "@/lib/validators";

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

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const db = getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const user = rows[0];
    if (!user) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(
      password,
      user.passwordSalt,
      user.passwordHash
    );
    if (!valid) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const signedCookie = await createSessionForUser(user.id);
    const isHttps = new URL(req.url).protocol === "https:";

    return Response.json(
      {
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          college: user.college,
          department: user.department,
          yearOfStudy: user.yearOfStudy,
          phone: user.phone,
          registrationCode: user.registrationCode,
          acceptedRulesAt: user.acceptedRulesAt,
          createdAt: user.createdAt,
        },
      },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildSessionCookieHeader(signedCookie, isHttps),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    console.error("Login error:", err);
    return Response.json(
      { error: "Unable to sign in right now. Please retry." },
      { status: 500 }
    );
  }
}
