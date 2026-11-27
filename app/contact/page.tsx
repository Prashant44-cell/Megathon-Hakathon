import Link from "next/link";
import {
  Building2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { CIT_INSTITUTION_INFO } from "@/lib/cit-data";
import { getEventConfig } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const config = await getEventConfig();

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
            CAMPUS LOCATION & CONTACTS
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-[#091e3a]">
            Contact & Campus Map
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[#3e526b]">
            Verified institutional location and public contact channels for
            Chennai Institute of Technology, plus configurable Megathon
            organizer contacts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Cards */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#091e3a]">
                  <Building2 className="h-5 w-5 text-[#1246b5]" />
                  CIT Campus Address
                </h2>
                <StatusBadge variant="confirmed">Verified Public</StatusBadge>
              </div>
              <address className="mt-4 not-italic text-sm leading-relaxed text-[#3e526b]">
                {CIT_INSTITUTION_INFO.addressLines.map((line) => (
                  <div key={line} className="font-medium text-[#091e3a]">
                    {line}
                  </div>
                ))}
              </address>
              <div className="mt-4 space-y-2 border-t border-[#d7e1ef] pt-4 text-sm text-[#3e526b]">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#1246b5]" />
                  <a
                    href={CIT_INSTITUTION_INFO.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#1246b5] hover:underline"
                  >
                    www.citchennai.edu.in
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#1246b5]" />
                  <span>
                    Reception: {CIT_INSTITUTION_INFO.publicReceptionPhone} ·
                    Mobile: {CIT_INSTITUTION_INFO.publicAdmissionsMobile}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#1246b5]" />
                  <span>General CIT Info: {CIT_INSTITUTION_INFO.publicEmail}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {CIT_INSTITUTION_INFO.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-semibold text-[#091e3a] hover:bg-[#e8f0fe]"
                  >
                    {social.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d7e1ef] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#091e3a]">
                  Megathon Organizer Desk
                </h2>
                <StatusBadge
                  variant={
                    config.organizerContactConfirmed ? "confirmed" : "tba"
                  }
                >
                  {config.organizerContactConfirmed
                    ? "Confirmed"
                    : "To be announced"}
                </StatusBadge>
              </div>
              {config.organizerContactConfirmed ? (
                <div className="mt-4 space-y-2 text-sm text-[#3e526b]">
                  <p>
                    <strong>Coordinator Email:</strong>{" "}
                    {config.organizerContactEmail || "Not specified"}
                  </p>
                  <p>
                    <strong>Coordinator Phone:</strong>{" "}
                    {config.organizerContactPhone || "Not specified"}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-[#3e526b]">
                  Dedicated student/faculty hackathon coordinator emails and
                  helpline numbers are marked <strong>To be announced</strong>{" "}
                  until entered and confirmed by event organizers in the Admin
                  Console.
                </p>
              )}

              <div className="mt-4 flex items-center gap-3 border-t border-[#d7e1ef] pt-4 text-xs text-[#5c708a]">
                <ShieldCheck className="h-4 w-4 text-[#1246b5]" />
                <span>
                  Read our{" "}
                  <Link href="/privacy" className="font-semibold text-[#1246b5] underline">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" className="font-semibold text-[#1246b5] underline">
                    Terms of Participation
                  </Link>
                  .
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Map */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#d7e1ef] bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d7e1ef] px-5 py-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#091e3a]">
                  <MapPin className="h-4 w-4 text-[#1246b5]" />
                  <span>
                    CIT Kundrathur Campus ({CIT_INSTITUTION_INFO.coordinates.dms})
                  </span>
                </div>
                <a
                  href={CIT_INSTITUTION_INFO.googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1246b5] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0e3894]"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <iframe
                title="Chennai Institute of Technology Campus Map"
                src={CIT_INSTITUTION_INFO.campusMapEmbedUrl}
                className="h-[420px] w-full border-0"
                loading="lazy"
              />
              <div className="bg-[#f8fafd] px-5 py-3 text-xs text-[#5c708a]">
                Coordinates: {CIT_INSTITUTION_INFO.coordinates.lat}° N,{" "}
                {CIT_INSTITUTION_INFO.coordinates.lng}° E · Plus Code:{" "}
                {CIT_INSTITUTION_INFO.coordinates.plusCode}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
