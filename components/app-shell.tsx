"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookmarkCheck,
  Briefcase,
  CalendarDays,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Scale,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth";

export function AppShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: AuthUser;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/opportunities", label: "Discover", icon: Compass },
    { href: "/tracker", label: "My Tracker", icon: BookmarkCheck },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
    { href: "/notifications", label: "Notifications", icon: Bell },
    { href: "/profile", label: "My Profile", icon: UserCog },
    { href: "/hosted", label: "CIT Events", icon: Briefcase },
  ];

  if (user.role === "faculty" || user.role === "admin") {
    navItems.push({
      href: "/faculty",
      label: "Faculty Portal",
      icon: GraduationCap,
    });
  }
  if (user.role === "judge" || user.role === "admin") {
    navItems.push({
      href: "/judge",
      label: "Judging Queue",
      icon: Scale,
    });
  }
  if (user.role === "admin") {
    navItems.push({
      href: "/admin",
      label: "Admin Console",
      icon: ShieldCheck,
    });
  }

  return (
    <main className="bg-[#f6f8fc]">
      <section className="blueprint-grid border-b border-[#d7e1ef] bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1246b5]">
                {user.role.toUpperCase()} WORKSPACE · {user.department}
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold text-[#091e3a]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#3e526b]">{subtitle}</p>
              )}
            </div>
            <span className="font-mono-tech rounded-lg border border-[#d7e1ef] bg-[#f8fafd] px-3 py-1.5 text-xs font-bold text-[#091e3a]">
              {user.registrationCode}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Persistent Desktop Sidebar / Compact Mobile Strip */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Workspace navigation"
              className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[#d7e1ef] bg-white p-2 lg:sticky lg:top-28 lg:flex-col"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? "bg-[#091e3a] text-white"
                        : "text-[#3e526b] hover:bg-[#f1f5fb] hover:text-[#091e3a]"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </div>
    </main>
  );
}
