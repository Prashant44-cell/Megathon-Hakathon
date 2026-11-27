import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { notificationPreferences, notifications } from "@/db/schema";
import { getCurrentUserFromRequest, getExternalEmailConfig } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { NotificationsCenter } from "@/components/notifications-center";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) redirect("/login");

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

  const prefs = prefRows[0] ?? {
    emailEnabled: false,
    digestFrequency: "instant",
    notifyNewMatches: true,
    notifyDeadlines: true,
    notifyFacultyRecs: true,
    notifySavedUpdates: true,
    reminderDaysBefore: 3,
  };

  return (
    <AppShell
      user={user}
      title="Notification Center"
      subtitle="Stay updated on matching opportunities, faculty recommendations, and upcoming deadlines."
    >
      <NotificationsCenter
        items={items}
        initialPrefs={prefs}
        emailProviderConfigured={getExternalEmailConfig().configured}
      />
    </AppShell>
  );
}
