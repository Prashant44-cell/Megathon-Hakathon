import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/server-data";
import { AppShell } from "@/components/app-shell";
import { StudentDashboard } from "@/components/student-dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) redirect("/login");

  const data = await getStudentDashboardData(user);

  return (
    <AppShell
      user={user}
      title={`Welcome back, ${user.fullName}`}
      subtitle="Your personalized opportunity matches, faculty recommendations, approaching deadlines, and application status."
    >
      <StudentDashboard
        profileCompleted={data.profileCompleted}
        recommended={data.recommended}
        tracked={data.tracked}
        facultyRecommended={data.facultyRecommended}
        approachingDeadlines={data.approachingDeadlines}
        notifications={data.notifications}
      />
    </AppShell>
  );
}
