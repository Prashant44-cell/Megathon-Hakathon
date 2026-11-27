import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getOpportunityByIdOrSlug } from "@/lib/server-data";
import { OpportunityDetailClient } from "@/components/opportunity-detail-client";

export const dynamic = "force-dynamic";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([
    params,
    getCurrentUserFromRequest(),
  ]);
  const opp = await getOpportunityByIdOrSlug(id, user);
  if (!opp) notFound();

  return (
    <main className="bg-[#f6f8fc] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Link
          href="/opportunities"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#1246b5] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Opportunity Explorer
        </Link>
        <OpportunityDetailClient opp={opp} user={user} />
      </div>
    </main>
  );
}
