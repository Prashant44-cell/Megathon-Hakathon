import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notificationPreferences, notifications } from "@/db/schema";
import {
  assertSameOrigin,
  getCurrentUserFromRequest,
  getExternalEmailConfig,
} from "@/lib/auth";
import { runDeadlineReminderSweep } from "@/lib/notifications";
import { notificationPrefsSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = getDb();
  const [items, prefRows] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(50),
    db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, user.id))
      .limit(1),
  ]);

  return Response.json(
    {
      items,
      preferences: prefRows[0] ?? {
        userId: user.id,
        emailEnabled: false,
        digestFrequency: "instant",
        notifyNewMatches: true,
        notifyDeadlines: true,
        notifyFacultyRecs: true,
        notifySavedUpdates: true,
        reminderDaysBefore: 3,
      },
      emailProviderConfigured: getExternalEmailConfig().configured,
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
      return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const db = getDb();
    const action = (rawBody as { action?: string })?.action;

    if (action === "markRead") {
      const id = String((rawBody as { id?: string }).id ?? "");
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(
          and(eq(notifications.id, id), eq(notifications.userId, user.id))
        );
      return Response.json({ ok: true });
    }

    if (action === "markAllRead") {
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, user.id));
      return Response.json({ ok: true });
    }

    if (action === "sweep") {
      const result = await runDeadlineReminderSweep();
      return Response.json({ ok: true, ...result });
    }

    if (action === "updatePrefs") {
      const parsed = notificationPrefsSchema.safeParse(rawBody);
      if (!parsed.success) {
        return Response.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid preferences." },
          { status: 400 }
        );
      }
      const now = new Date().toISOString();
      await db
        .insert(notificationPreferences)
        .values({
          userId: user.id,
          ...parsed.data,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: notificationPreferences.userId,
          set: { ...parsed.data, updatedAt: now },
        });
      return Response.json({ ok: true });
    }

    return Response.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Notifications POST error:", err);
    return Response.json(
      { error: "Unable to update notifications." },
      { status: 500 }
    );
  }
}
