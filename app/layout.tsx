import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { getEventConfig, getStudentDashboardData } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Megathon @ CIT — Chennai Institute of Technology Hackathon Platform",
  description:
    "Discover challenges, form student engineering teams, submit prototypes, and follow live evaluations on Megathon, hosted for Chennai Institute of Technology (CIT), Kundrathur.",
  icons: {
    icon: [{ url: "/favicon.jpg", type: "image/jpeg" }],
    shortcut: "/favicon.jpg",
    apple: "/favicon.jpg",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, config] = await Promise.all([
    getCurrentUserFromRequest(),
    getEventConfig(),
  ]);
  const unreadCount = user
    ? (await getStudentDashboardData(user)).unreadCount
    : 0;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#1246b5] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#091e3a] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <SiteHeader
          user={user}
          eventName={config.eventName}
          unreadCount={unreadCount}
        />
        <div id="main-content" className="flex-1">
          {children}
        </div>
        <SiteFooter config={config} />
      </body>
    </html>
  );
}
