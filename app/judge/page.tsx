import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getJudgeDashboardData } from "@/lib/server-data";
import { JudgeDashboard } from "@/components/judge-dashboard";

export const dynamic = "force-dynamic";

export default async function JudgePage() {
  const user = await getCurrentUserFromRequest();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "judge" && user.role !== "admin") {
    return (
      <main className="bg-[#f6f8fc] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#091e3a]">
            Judging Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Your account ({user.email}) holds the{" "}
            <strong>{user.role}</strong> role. Only assigned judges or
            organizers can access the Judging Dashboard.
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

  const data = await getJudgeDashboardData(user);

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            JURY EVALUATION PORTAL
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a] sm:text-4xl">
            Judging Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Signed in as <strong>{user.fullName}</strong> ({user.role}).
            Review assigned submissions, inspect code/decks, and score using the
            100-point rubric.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <JudgeDashboard user={user} config={data.config} items={data.items} />
      </section>
    </main>
  );
}
