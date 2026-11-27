"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  Bell,
  Briefcase,
  CalendarDays,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  Search,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth";

const PUBLIC_NAV = [
  { href: "/opportunities", label: "Discover", icon: Compass },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/hosted", label: "CIT Hosted", icon: Briefcase },
  { href: "/contact", label: "Campus & Help", icon: GraduationCap },
];

export function SiteHeader({
  user,
  eventName,
  unreadCount = 0,
}: {
  user: AuthUser | null;
  eventName: string;
  unreadCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  function handleGlobalSearch(e: FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileOpen(false);
    router.push(q ? `/opportunities?q=${encodeURIComponent(q)}` : "/opportunities");
  }

  const portalHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "faculty"
        ? "/faculty"
        : user?.role === "judge"
          ? "/judge"
          : "/dashboard";

  const portalLabel =
    user?.role === "admin"
      ? "Admin Console"
      : user?.role === "faculty"
        ? "Faculty Portal"
        : user?.role === "judge"
          ? "Judge Portal"
          : "Dashboard";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#d7e1ef] bg-white/95 backdrop-blur-md">
      {/* CIT Institutional Strip */}
      <div className="bg-[#091e3a] px-4 py-1.5 text-xs text-sky-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
            <span>
              Chennai Institute of Technology · Unified Opportunity & Event
              Platform
            </span>
          </div>
          <div className="hidden items-center gap-4 text-[11px] text-sky-200 sm:flex">
            <span>NAAC A+ · Autonomous · Kundrathur, Chennai</span>
            <a
              href="https://www.citchennai.edu.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-sky-400/60 underline-offset-2 hover:text-white"
            >
              citchennai.edu.in
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#091e3a] text-white shadow-sm">
            <svg
              viewBox="0 0 36 36"
              className="h-6 w-6"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="3"
                width="30"
                height="30"
                rx="6"
                stroke="#60A5FA"
                strokeWidth="2"
              />
              <path
                d="M9.5 24.5V11.5L18 19.5L26.5 11.5V24.5"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="18" cy="10" r="2.2" fill="#F59E0B" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#091e3a]">
              {eventName}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1246b5]">
              Discovery & Alerts
            </span>
          </span>
        </Link>

        {/* Global Search (Desktop) */}
        <form
          onSubmit={handleGlobalSearch}
          className="hidden max-w-xs flex-1 md:block"
          role="search"
        >
          <label className="relative block">
            <span className="sr-only">Search all opportunities</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search contests, hackathons, internships..."
              className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-1.5 pr-3 pl-9 text-xs text-[#091e3a] placeholder:text-[#5c708a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
            />
          </label>
        </form>

        {/* Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {PUBLIC_NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#e8f0fe] text-[#1246b5] font-semibold"
                    : "text-[#3e526b] hover:bg-[#f1f5fb] hover:text-[#091e3a]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d7e1ef] text-[#3e526b] hover:bg-[#f1f5fb]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href={portalHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1246b5]/25 bg-[#e8f0fe] px-3 py-1.5 text-xs font-bold text-[#1246b5] hover:bg-[#dce8fd]"
              >
                {user.role === "admin" ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : user.role === "judge" ? (
                  <Scale className="h-4 w-4" />
                ) : (
                  <LayoutDashboard className="h-4 w-4" />
                )}
                {portalLabel}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d7e1ef] px-2.5 py-1.5 text-xs font-semibold text-[#3e526b] hover:bg-[#f1f5fb]"
              >
                <LogOut className="h-3.5 w-3.5" />
                {signingOut ? "..." : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#091e3a] hover:bg-[#f1f5fb]"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1246b5] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0e3894]"
              >
                <UserPlus className="h-4 w-4" />
                Student Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && (
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d7e1ef] text-[#091e3a]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#d7e1ef] text-[#091e3a]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#d7e1ef] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleGlobalSearch} className="mb-3" role="search">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search contests, hackathons, internships..."
              className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] px-3.5 py-2 text-sm text-[#091e3a]"
            />
          </form>
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1.5">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#3e526b] hover:bg-[#f1f5fb]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#d7e1ef] pt-3">
            {user ? (
              <>
                <Link
                  href={portalHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#1246b5] px-4 py-2.5 text-center text-sm font-bold text-white"
                >
                  Open {portalLabel}
                </Link>
                <Link
                  href="/tracker"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#d7e1ef] px-4 py-2 text-center text-sm font-semibold text-[#091e3a]"
                >
                  Application Tracker
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-[#d7e1ef] px-4 py-2 text-sm font-semibold text-[#3e526b]"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#d7e1ef] px-4 py-2 text-center text-sm font-semibold text-[#091e3a]"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#1246b5] px-4 py-2 text-center text-sm font-bold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
