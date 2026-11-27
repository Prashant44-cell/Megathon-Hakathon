import { getCurrentUserFromRequest } from "@/lib/auth";
import { getEnrichedOpportunities } from "@/lib/server-data";
import { OpportunityExplorer } from "@/components/opportunity-explorer";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const [user, params] = await Promise.all([
    getCurrentUserFromRequest(),
    searchParams,
  ]);
  const opportunities = await getEnrichedOpportunities(user, false);

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            UNIFIED COMPETITION & OPPORTUNITY CATALOG
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a] sm:text-4xl">
            Discover Opportunities
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#3e526b]">
            Search coding contests, hackathons, research challenges,
            internships, and CIT-hosted events. Eligibility is checked against
            your profile where specified and flagged for verification when
            unknown.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <OpportunityExplorer
          initialOpportunities={opportunities}
          user={user}
          initialQuery={params.q ?? ""}
          initialCategory={params.category ?? "All"}
        />
      </section>
    </main>
  );
}
