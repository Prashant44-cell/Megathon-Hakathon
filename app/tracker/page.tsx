import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/server-data";
import { AppShell } from "@/components/app-shell";
import { ApplicationTracker } from "@/components/application-tracker";

export const dynamic = "force-dynamic";

export default async function TrackerPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) redirect("/login");

  const data = await getStudentDashboardData(user);

  return (
    <AppShell
      user={user}
      title="Saved & Application Tracker"
      subtitle="Track external applications manually (Saved → Completed), attach project links & certificates, and monitor CIT-verified outcomes."
    >
      <ApplicationTracker items={data.tracked} />
    </AppShell>
  );
}
