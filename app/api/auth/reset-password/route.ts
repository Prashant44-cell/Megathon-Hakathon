import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, sessions, users } from "@/db/schema";
import {
  assertSameOrigin,
  buildSessionCookieHeader,
  createSessionForUser,
  generateSaltHex,
  hashPassword,
  sha256Hex,
} from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/bootstrap";
import { resetPasswordSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    if (!assertSameOrigin(req)) {
      return Response.json({ error: "Invalid request origin." }, { status: 403 });
    }

    await ensureDatabaseReady();

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = resetPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reset input." },
        { status: 400 }
      );
    }

    const tokenHash = await sha256Hex(parsed.data.token);
    const nowIso = new Date().toISOString();
    const db = getDb();

    const resetRows = await db
      .select()
      .from(passwordResets)
      .where(
        and(
          eq(passwordResets.tokenHash, tokenHash),
          isNull(passwordResets.usedAt),
          gt(passwordResets.expiresAt, nowIso)
        )
      )
      .limit(1);

    const record = resetRows[0];
    if (!record) {
      return Response.json(
        { error: "This recovery token is invalid or has expired." },
        { status: 400 }
      );
    }

    const newSalt = generateSaltHex();
    const newHash = await hashPassword(parsed.data.password, newSalt);

    await db.batch([
      db
        .update(users)
        .set({ passwordHash: newHash, passwordSalt: newSalt })
        .where(eq(users.id, record.userId)),
      db
        .update(passwordResets)
        .set({ usedAt: nowIso })
        .where(eq(passwordResets.id, record.id)),
      db.delete(sessions).where(eq(sessions.userId, record.userId)),
    ]);

    const signedCookie = await createSessionForUser(record.userId);
    const isHttps = new URL(req.url).protocol === "https:";

    return Response.json(
      { ok: true, message: "Your password has been updated and you are signed in." },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildSessionCookieHeader(signedCookie, isHttps),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    console.error("Reset password error:", err);
    return Response.json(
      { error: "Unable to reset password. Please try again." },
      { status: 500 }
    );
  }
}
