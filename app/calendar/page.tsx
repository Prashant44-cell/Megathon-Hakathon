import { getCurrentUserFromRequest } from "@/lib/auth";
import { getEnrichedOpportunities } from "@/lib/server-data";
import { DeadlineCalendar } from "@/components/deadline-calendar";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = await getCurrentUserFromRequest();
  const opportunities = await getEnrichedOpportunities(user, false);

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            SCHEDULE & DEADLINES
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a] sm:text-4xl">
            Opportunity Deadline Calendar
          </h1>
          <p className="mt-2 text-sm text-[#3e526b]">
            Switch between chronological List View and Month Grid View to plan
            your coding contests, hackathons, research submissions, and
            internships.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <DeadlineCalendar opportunities={opportunities} />
      </section>
    </main>
  );
}
