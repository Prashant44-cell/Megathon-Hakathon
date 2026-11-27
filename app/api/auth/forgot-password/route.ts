import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResets, users } from "@/db/schema";
import {
  assertSameOrigin,
  generateRandomToken,
  getExternalEmailConfig,
  sha256Hex,
} from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/bootstrap";
import { forgotPasswordSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

function getResendApiKey(): string | undefined {
  return typeof process !== "undefined" ? process.env?.RESEND_API_KEY : undefined;
}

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

    const parsed = forgotPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Enter a valid email." },
        { status: 400 }
      );
    }

    const db = getDb();
    const emailCfg = getExternalEmailConfig();
    const requestUrl = new URL(req.url);
    const isLoopback = ["localhost", "127.0.0.1", "::1"].includes(
      requestUrl.hostname
    );

    const rows = await db
      .select({ id: users.id, email: users.email, fullName: users.fullName })
      .from(users)
      .where(eq(users.email, parsed.data.email))
      .limit(1);

    let devPreviewResetUrl: string | undefined;

    if (rows[0]) {
      const rawToken = generateRandomToken(24);
      const tokenHash = await sha256Hex(rawToken);
      const now = new Date();
      const expires = new Date(now.getTime() + 1000 * 60 * 30);

      await db.insert(passwordResets).values({
        id: crypto.randomUUID(),
        userId: rows[0].id,
        tokenHash,
        expiresAt: expires.toISOString(),
        usedAt: null,
        createdAt: now.toISOString(),
      });

      const resetLink = `${requestUrl.origin}/forgot-password?token=${encodeURIComponent(rawToken)}`;

      const resendKey = getResendApiKey();
      if (emailCfg.configured && resendKey) {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: emailCfg.fromAddress,
            to: [rows[0].email],
            subject: "Reset your Megathon @ CIT password",
            text: `Hello ${rows[0].fullName},\n\nUse the following link within 30 minutes to reset your password:\n${resetLink}\n`,
          }),
        });
        if (!res.ok) {
          console.error("Resend dispatch failed:", res.status);
          return Response.json(
            { error: "Failed to dispatch recovery email via configured provider." },
            { status: 502 }
          );
        }
      } else if (isLoopback) {
        // Only exposed on loopback when no external email provider is configured
        devPreviewResetUrl = resetLink;
      }
    }

    return Response.json({
      ok: true,
      emailProviderConfigured: emailCfg.configured,
      message: emailCfg.configured
        ? "If an account exists for that email, a password reset link has been sent."
        : "External email delivery requires RESEND_API_KEY and EMAIL_FROM environment credentials. In local sandbox mode, matching accounts generate an immediate preview recovery link below.",
      ...(devPreviewResetUrl ? { devPreviewResetUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return Response.json(
      { error: "Unable to process password recovery request." },
      { status: 500 }
    );
  }
}
