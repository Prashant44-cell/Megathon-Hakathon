import Link from "next/link";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const config = await getEventConfig();

  return (
    <main className="bg-[#f6f8fc] py-12">
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#d7e1ef] bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
          PARTICIPATION TERMS
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#091e3a]">
          Terms of Participation & Code of Conduct
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
          By registering on Megathon, you agree to adhere to the rules,
          integrity expectations, and status disclosures below.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3e526b]">
          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              1. Proposed vs Confirmed Event Commitments
            </h2>
            <p className="mt-1">
              Any schedule, venue hall, sponsor tier, or prize amount marked{" "}
              <strong>Proposed</strong> or <strong>To be announced</strong>{" "}
              is illustrative and configurable by event organizers. Only items
              explicitly marked <strong>Confirmed</strong> constitute finalized
              event details.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              2. Hackathon Rules
            </h2>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#3e526b]">
              {config.rulesText}
            </pre>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              3. Code of Conduct
            </h2>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#3e526b]">
              {config.codeOfConductText}
            </pre>
          </section>
        </div>

        <div className="mt-8 border-t border-[#d7e1ef] pt-6">
          <Link
            href="/register"
            className="inline-flex rounded-xl bg-[#1246b5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e3894]"
          >
            Proceed to Registration
          </Link>
        </div>
      </div>
    </main>
  );
}
