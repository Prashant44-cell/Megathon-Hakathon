import { redirect } from "next/navigation";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/server-data";
import { AppShell } from "@/components/app-shell";
import { StudentProfileForm } from "@/components/student-profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUserFromRequest();
  if (!user) redirect("/login");

  const data = await getStudentDashboardData(user);

  return (
    <AppShell
      user={user}
      title="Student Onboarding & Profile"
      subtitle="Keep your academic details, skills, interests, and preferred opportunity modes up to date for accurate rule-based matching."
    >
      <StudentProfileForm
        user={user}
        initialProfile={data.matchableProfile}
        initialDegree={data.profile?.degree ?? "B.E. / B.Tech"}
        initialGradYear={data.profile?.graduationYear ?? 2028}
        initialPortfolio={data.profile?.portfolioUrl ?? ""}
        initialGithub={data.profile?.githubUrl ?? ""}
        initialResumeId={data.profile?.resumeFileId ?? null}
      />
    </AppShell>
  );
}
