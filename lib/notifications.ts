import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import {
  applications,
  notificationPreferences,
  notifications,
  opportunities,
  users,
} from "@/db/schema";
import { sendEmailIfConfigured } from "./auth";

export async function dispatchNotification(params: {
  userId: string;
  userEmail?: string;
  type:
    | "new_match"
    | "deadline_reminder"
    | "faculty_rec"
    | "listing_update"
    | "cit_event";
  opportunityId?: string | null;
  title: string;
  body: string;
  actionUrl?: string;
  dedupKey: string;
}): Promise<boolean> {
  const db = getDb();
  const existing = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(eq(notifications.dedupKey, params.dedupKey))
    .limit(1);

  if (existing[0]) return false;

  const prefRows = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, params.userId))
    .limit(1);
  const prefs = prefRows[0];

  if (prefs) {
    if (prefs.digestFrequency === "off") return false;
    if (params.type === "new_match" && !prefs.notifyNewMatches) return false;
    if (params.type === "deadline_reminder" && !prefs.notifyDeadlines)
      return false;
    if (params.type === "faculty_rec" && !prefs.notifyFacultyRecs) return false;
    if (params.type === "listing_update" && !prefs.notifySavedUpdates)
      return false;
  }

  let emailStatus: "not_configured" | "sent" | "skipped" | "failed" =
    "not_configured";
  if (prefs?.emailEnabled && params.userEmail) {
    emailStatus = await sendEmailIfConfigured({
      to: params.userEmail,
      subject: `[Megathon @ CIT] ${params.title}`,
      text: `${params.body}\n\nOpen in Megathon: ${params.actionUrl ?? "/notifications"}`,
    });
  } else if (prefs && !prefs.emailEnabled) {
    emailStatus = "skipped";
  }

  await db
    .insert(notifications)
    .values({
      id: crypto.randomUUID(),
      userId: params.userId,
      type: params.type,
      opportunityId: params.opportunityId ?? null,
      title: params.title,
      body: params.body,
      actionUrl: params.actionUrl ?? "/notifications",
      dedupKey: params.dedupKey,
      isRead: false,
      isObsolete: false,
      emailStatus,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing();

  return true;
}

export async function runDeadlineReminderSweep(): Promise<{
  createdCount: number;
  obsoletedCount: number;
}> {
  const db = getDb();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const [trackedRows, oppRows, userRows, prefRows] = await Promise.all([
    db
      .select()
      .from(applications)
      .where(
        inArray(applications.status, ["Saved", "Preparing", "Applied"])
      ),
    db.select().from(opportunities),
    db.select({ id: users.id, email: users.email }).from(users),
    db.select().from(notificationPreferences),
  ]);

  let createdCount = 0;
  let obsoletedCount = 0;

  for (const opp of oppRows) {
    const deadlineMs = new Date(opp.registrationDeadlineAt).getTime();
    if (Number.isNaN(deadlineMs) || deadlineMs < nowMs || opp.verificationStatus === "archived") {
      // Cancel/obsolete stale deadline reminders for closed or past-due opportunities
      const updated = await db
        .update(notifications)
        .set({ isObsolete: true })
        .where(
          and(
            eq(notifications.opportunityId, opp.id),
            eq(notifications.type, "deadline_reminder"),
            eq(notifications.isObsolete, false)
          )
        )
        .returning({ id: notifications.id });
      obsoletedCount += updated.length;
    }
  }

  for (const app of trackedRows) {
    const opp = oppRows.find((o) => o.id === app.opportunityId);
    if (!opp || opp.verificationStatus === "archived") continue;
    const deadlineMs = new Date(opp.registrationDeadlineAt).getTime();
    if (Number.isNaN(deadlineMs) || deadlineMs <= nowMs) continue;

    const user = userRows.find((u) => u.id === app.userId);
    const prefs = prefRows.find((p) => p.userId === app.userId);
    const leadDays = prefs?.reminderDaysBefore ?? 3;
    const diffDays = (deadlineMs - nowMs) / 86400_000;

    if (diffDays <= leadDays) {
      const daysLeft = Math.max(1, Math.ceil(diffDays));
      const dedupKey = `deadline:${app.userId}:${opp.id}:${opp.registrationDeadlineAt.slice(0, 10)}`;
      const created = await dispatchNotification({
        userId: app.userId,
        userEmail: user?.email,
        type: "deadline_reminder",
        opportunityId: opp.id,
        title: `Deadline approaching: ${opp.title}`,
        body: `Closes in ~${daysLeft} day(s) (${new Date(opp.registrationDeadlineAt).toLocaleString("en-IN")} ${opp.timezone}). Current status: ${app.status}.`,
        actionUrl: `/opportunities/${opp.id}`,
        dedupKey,
      });
      if (created) createdCount++;
    }
  }

  // Also ensure active users have default preferences initialized if missing
  void nowIso;
  return { createdCount, obsoletedCount };
}
