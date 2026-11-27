import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/server-data";
import { AppShell } from "@/components/app-shell";
import { AdminDashboard } from "@/components/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    return (
      <main className="bg-[#f6f8fc] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#091e3a]">
            Organizer Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Signed in as <strong>{user.email}</strong> ({user.role}). Only
            verified event organizers with the <strong>admin</strong> role can
            configure Megathon settings, assign judges, or publish results.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white"
          >
            Return to Participant Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const data = await getAdminDashboardData();

  return (
    <AppShell
      user={user}
      title="Megathon Admin Console"
      subtitle="Verify opportunities, run batch source imports, manage user roles & faculty assignments, and configure CIT-hosted events."
    >
      <AdminDashboard data={data} />
    </AppShell>
  );
}
