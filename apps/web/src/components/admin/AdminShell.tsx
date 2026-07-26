"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export type AdminTab = "overview" | "serviceFees" | "jobs" | "featured" | "homepage" | "account";

const nav: { id: AdminTab; label: string; hint: string }[] = [
  { id: "overview", label: "Overview", hint: "Platform snapshot" },
  { id: "serviceFees", label: "Service fees", hint: "Per-service Bridge %" },
  { id: "jobs", label: "Jobs", hint: "Assign & track bookings" },
  { id: "featured", label: "Featured", hint: "Homepage curation" },
  { id: "homepage", label: "Homepage", hint: "Copy & default fee" },
  { id: "account", label: "Account", hint: "Name, email & password" },
];

type Props = {
  adminName: string;
  tab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  pendingJobs: number;
  children: ReactNode;
};

export function AdminShell({ adminName, tab, onTabChange, pendingJobs, children }: Props) {
  return (
    <DashboardShell
      roleLabel="Administrator"
      deskTitle="Admin"
      userName={adminName}
      subtitle="Manage platform settings, fees, and jobs."
      nav={nav.map((item) => ({
        ...item,
        badge: item.id === "jobs" && pendingJobs > 0 ? pendingJobs : undefined,
      }))}
      tab={tab}
      onTabChange={(id) => onTabChange(id as AdminTab)}
      headerEyebrow="Control center"
      headerActions={
        <div className="flex items-center gap-2">
          <Link
            href="/services"
            className="rounded-lg border border-ink-900/12 px-3 py-2 text-sm font-medium text-ink-800 hover:bg-mist-50"
          >
            Services
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-ink-900 px-3 py-2 text-sm font-semibold text-mist-50 hover:bg-ink-800 lg:hidden"
          >
            View site
          </Link>
        </div>
      }
      footerLink={{ href: "/", label: "← View public site" }}
    >
      {children}
    </DashboardShell>
  );
}
