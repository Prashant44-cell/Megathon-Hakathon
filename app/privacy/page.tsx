import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="bg-[#f6f8fc] py-12">
      <div className="mx-auto max-w-4xl rounded-2xl border border-[#d7e1ef] bg-white p-8 shadow-xs sm:p-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
          PLATFORM GOVERNANCE
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#091e3a]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
          This Privacy Policy explains how Megathon @ CIT handles participant,
          judge, and organizer account data.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3e526b]">
          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              1. Information Collected
            </h2>
            <p className="mt-1">
              When registering for Megathon, we store your full name, email
              address, hashed password (PBKDF2-SHA256 with a unique random
              salt), college/institution name, department, year of study,
              optional phone number, registration confirmation code, team
              membership, and project submission details (repository URLs, demo
              URLs, and uploaded presentation decks).
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              2. Access & Visibility Controls
            </h2>
            <p className="mt-1">
              Uploaded presentation files are stored behind authenticated
              server-side access checks and can be downloaded only by members of
              your team, judges explicitly assigned to your submission, and
              verified event organizers. Public visitors never see private
              emails, phone numbers, or draft submissions.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              3. Security Practices
            </h2>
            <p className="mt-1">
              Sessions use HMAC-signed HTTP-only cookies paired with server-side
              database session verification. Do not upload private API keys,
              passwords, or sensitive personal data into project descriptions or
              pitch decks.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#091e3a]">
              4. Inquiries
            </h2>
            <p className="mt-1">
              For privacy questions or data removal requests, refer to the{" "}
              <Link href="/contact" className="font-semibold text-[#1246b5] underline">
                Contact & Campus Directory
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
