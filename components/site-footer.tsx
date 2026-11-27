import Link from "next/link";
import { ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { CIT_INSTITUTION_INFO } from "@/lib/cit-data";
import type { ParsedEventConfig } from "@/lib/server-data";

export function SiteFooter({ config }: { config: ParsedEventConfig }) {
  return (
    <footer className="no-print border-t border-[#1c355b] bg-[#091e3a] text-sky-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & CIT Identity */}
          <div className="space-y-3">
            <div className="font-display text-xl font-extrabold text-white">
              {config.eventName}
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {CIT_INSTITUTION_INFO.name}
            </p>
            <p className="text-sm leading-relaxed text-sky-100/80">
              &ldquo;{CIT_INSTITUTION_INFO.motto}&rdquo; — An engineering
              hackathon hosting portal designed for student builders, mentors,
              and faculty reviewers.
            </p>
            <p className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-sky-200">
              Unconfirmed dates, venue halls, sponsors, and prize commitments
              are visibly labeled <strong>Proposed</strong> or{" "}
              <strong>To be announced</strong> until confirmed by organizers.
            </p>
          </div>

          {/* Platform Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Event Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sky-100/85">
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  About & Eligibility
                </Link>
              </li>
              <li>
                <Link
                  href="/challenges"
                  className="hover:text-white hover:underline"
                >
                  Themes & Challenges
                </Link>
              </li>
              <li>
                <Link
                  href="/details"
                  className="hover:text-white hover:underline"
                >
                  Rules, Judging & FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/timeline"
                  className="hover:text-white hover:underline"
                >
                  Hackathon Timeline
                </Link>
              </li>
              <li>
                <Link
                  href="/prizes"
                  className="hover:text-white hover:underline"
                >
                  Prizes & Benefits
                </Link>
              </li>
              <li>
                <Link
                  href="/results"
                  className="hover:text-white hover:underline"
                >
                  Results & Showcase
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Governance */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Portals & Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sky-100/85">
              <li>
                <Link
                  href="/register"
                  className="hover:text-white hover:underline"
                >
                  Participant Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-white hover:underline"
                >
                  Participant Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/submit"
                  className="hover:text-white hover:underline"
                >
                  Project Submissions
                </Link>
              </li>
              <li>
                <Link href="/judge" className="hover:text-white hover:underline">
                  Judging Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white hover:underline">
                  Organizer Admin Console
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white hover:underline">
                  Terms & Code of Conduct
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified CIT Campus & Contacts */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              CIT Campus & Contacts
            </h3>
            <div className="flex items-start gap-2 text-sm text-sky-100/85">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
              <address className="not-italic leading-relaxed">
                {CIT_INSTITUTION_INFO.addressLines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </address>
            </div>
            <div className="space-y-1.5 text-xs text-sky-200">
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-sky-300" />
                <a
                  href={CIT_INSTITUTION_INFO.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white hover:underline"
                >
                  www.citchennai.edu.in
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-sky-300" />
                <span>
                  CIT Reception: {CIT_INSTITUTION_INFO.publicReceptionPhone}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-sky-300" />
                <span>CIT Info: {CIT_INSTITUTION_INFO.publicEmail}</span>
              </div>
              <div className="pt-1 text-[11px] text-amber-200">
                Megathon Organizer Desk:{" "}
                {config.organizerContactConfirmed &&
                config.organizerContactEmail
                  ? config.organizerContactEmail
                  : "To be announced"}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {CIT_INSTITUTION_INFO.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-white/20 px-2.5 py-1 text-xs font-medium text-sky-100 hover:bg-white/10 hover:text-white"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-sky-200/80 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Megathon Event Platform · Campus
            reference: Chennai Institute of Technology, Kundrathur, Chennai
            600069.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-white">
              Campus Map & Help
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
