"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export type DashboardNavItem = {
  id: string;
  label: string;
  hint: string;
  badge?: number;
};

type Props = {
  roleLabel: string;
  deskTitle: string;
  userName: string;
  subtitle?: string;
  nav: DashboardNavItem[];
  tab: string;
  onTabChange: (tab: string) => void;
  headerEyebrow: string;
  headerActions?: ReactNode;
  footerLink?: { href: string; label: string };
  children: ReactNode;
};

export function DashboardShell({
  roleLabel,
  deskTitle,
  userName,
  subtitle,
  nav,
  tab,
  onTabChange,
  headerEyebrow,
  headerActions,
  footerLink,
  children,
}: Props) {
  return (
    <div className="min-h-[calc(100vh-4rem)] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-ink-900/10 bg-ink-950 text-mist-50 lg:min-h-[calc(100vh-4rem)] lg:border-b-0 lg:border-r">
        <div className="px-5 py-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass-400">
            Webypixels
          </p>
          <p className="mt-1 font-display text-xl text-white">{deskTitle}</p>
          <p className="mt-1 text-xs text-mist-200/70">{roleLabel} · {userName}</p>
          {subtitle ? <p className="mt-2 text-xs leading-relaxed text-mist-200/55">{subtitle}</p> : null}
        </div>

        <nav className="px-3 pb-4 lg:pb-6">
          <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {nav.map((item) => {
              const active = tab === item.id;
              return (
                <li key={item.id} className="min-w-[140px] shrink-0 lg:min-w-0">
                  <button
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                      active
                        ? "bg-white/10 text-white ring-1 ring-white/10"
                        : "text-mist-200/85 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span className="mt-0.5 block text-[11px] font-normal text-mist-200/60">
                        {item.hint}
                      </span>
                    </span>
                    {item.badge ? (
                      <span className="ml-2 rounded-full bg-brass-500 px-2 py-0.5 text-[10px] font-bold text-ink-950">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {footerLink ? (
          <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
            <Link
              href={footerLink.href}
              className="text-sm font-medium text-brass-300 transition hover:text-brass-200"
            >
              {footerLink.label}
            </Link>
          </div>
        ) : null}
      </aside>

      <div className="bg-mist-50/80">
        <header className="sticky top-0 z-20 border-b border-ink-900/8 bg-white/90 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-600">
                {headerEyebrow}
              </p>
              <h1 className="font-display text-2xl text-ink-950">
                {nav.find((n) => n.id === tab)?.label ?? "Dashboard"}
              </h1>
            </div>
            {headerActions}
          </div>
        </header>

        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
