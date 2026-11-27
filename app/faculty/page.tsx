import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getFacultyDashboardData } from "@/lib/server-data";
import { AppShell } from "@/components/app-shell";
import { FacultyDashboard } from "@/components/faculty-dashboard";

export const dynamic = "force-dynamic";

export default async function FacultyPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) redirect("/login");

  if (user.role !== "faculty" && user.role !== "admin") {
    return (
      <main className="bg-[#f6f8fc] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#091e3a]">
            Faculty Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Your account ({user.email}) holds the <strong>{user.role}</strong>{" "}
            role. Only authorized CIT faculty or administrators can access
            department recommendations and student participation reports.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
          >
            Return to Student Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const data = await getFacultyDashboardData(user);

  return (
    <AppShell
      user={user}
      title="Faculty Mentorship & Reports"
      subtitle="Recommend opportunities to assigned departments, guide student applications, and verify participation outcomes."
    >
      <FacultyDashboard data={data} />
    </AppShell>
  );
}
