"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/pricing";
import { BookingActions } from "@/components/BookingActions";
import {
  EmptyState,
  FieldLabel,
  FilterBar,
  Panel,
  StatCard,
  StatusPill,
  bookingStatusTone,
  inputClass,
  selectClass,
} from "@/components/admin/AdminUi";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AccountSettingsForm,
  type AccountData,
} from "@/components/dashboard/AccountSettingsForm";
import { ProviderProfileForm } from "@/components/provider/ProviderProfileForm";
import { ProviderServicesManager } from "@/components/provider/ProviderServicesManager";

type Category = { id: string; name: string };

type ServiceRow = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  priceUnit: string;
  active: boolean;
  category: Category;
};

type BookingRow = {
  id: string;
  status: string;
  serviceTitle: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  address: string;
  city: string;
  notes: string | null;
  subtotalCents: number;
  createdAt: string;
};

type Profile = {
  bio: string;
  city: string;
  areas: string;
  phone: string;
  ratingAvg: number;
  ratingCount: number;
  verified: boolean;
};

type Stats = {
  liveServices: number;
  activeJobs: number;
  completedJobs: number;
  reviews: number;
  totalEarningsCents: number;
};

type Props = {
  userName: string;
  account: AccountData;
  profile: Profile;
  stats: Stats;
  categories: Category[];
  services: ServiceRow[];
  bookings: BookingRow[];
};

const nav = [
  { id: "overview", label: "Overview", hint: "Desk snapshot" },
  { id: "profile", label: "Business profile", hint: "Bio & coverage" },
  { id: "services", label: "Services", hint: "Pricing & listings" },
  { id: "jobs", label: "Bridge jobs", hint: "Assignments" },
  { id: "account", label: "Account", hint: "Name, email & password" },
] as const;

type Tab = (typeof nav)[number]["id"];

export function ProviderDashboard({
  userName,
  account,
  profile,
  stats,
  categories,
  services,
  bookings,
}: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [displayName, setDisplayName] = useState(userName);
  const [accountData, setAccountData] = useState(account);
  const [jobSearch, setJobSearch] = useState("");
  const [jobStatus, setJobStatus] = useState("");

  const jobStatuses = useMemo(
    () => [...new Set(bookings.map((b) => b.status))].sort(),
    [bookings]
  );

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (jobStatus && booking.status !== jobStatus) return false;
      if (q) {
        const haystack =
          `${booking.serviceTitle} ${booking.customerName} ${booking.city} ${booking.status}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, jobSearch, jobStatus]);

  const activeJobs = bookings.filter((b) =>
    ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DISPUTED"].includes(b.status)
  );

  const subtitle = `${profile.city} · ★ ${profile.ratingAvg.toFixed(1)}${profile.verified ? " · Verified" : ""}`;

  return (
    <DashboardShell
      roleLabel="Provider"
      deskTitle="Provider desk"
      userName={displayName}
      subtitle={subtitle}
      nav={nav.map((item) => ({
        ...item,
        badge: item.id === "jobs" && stats.activeJobs > 0 ? stats.activeJobs : undefined,
      }))}
      tab={tab}
      onTabChange={(id) => setTab(id as Tab)}
      headerEyebrow="Provider dashboard"
      footerLink={{ href: "/services", label: "← View public listings" }}
    >
      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Live services" value={stats.liveServices} accent="brass" />
            <StatCard label="Active jobs" value={stats.activeJobs} hint="Needs action" accent="amber" />
            <StatCard label="Completed jobs" value={stats.completedJobs} accent="emerald" />
            <StatCard
              label="Earned (Bridge)"
              value={formatPrice(stats.totalEarningsCents)}
              hint={`${stats.reviews} reviews`}
              accent="ink"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel
              title="Active Bridge jobs"
              description="Assignments that need your attention"
              action={
                activeJobs.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setTab("jobs")}
                    className="text-sm font-semibold text-ink-800 hover:text-ink-950"
                  >
                    View all →
                  </button>
                ) : null
              }
            >
              {activeJobs.length === 0 ? (
                <EmptyState
                  title="No active assignments"
                  description="Bridge jobs assigned to you will appear here."
                />
              ) : (
                <ul className="space-y-3">
                  {activeJobs.slice(0, 4).map((booking) => (
                    <li
                      key={booking.id}
                      className="rounded-lg border border-ink-900/8 bg-mist-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <StatusPill
                            label={booking.status.replace("_", " ")}
                            tone={bookingStatusTone(booking.status)}
                          />
                          <p className="mt-2 font-semibold text-ink-950">{booking.serviceTitle}</p>
                          <p className="text-sm text-ink-700">
                            {booking.customerName} · {booking.city}
                          </p>
                        </div>
                        <p className="font-display text-lg text-ink-900">
                          {formatPrice(booking.subtotalCents)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel title="Your profile" description="Public listing summary">
                <p className="text-sm leading-relaxed text-ink-700">{profile.bio}</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-4 border-b border-ink-900/6 pb-2">
                    <dt className="text-ink-600">Areas</dt>
                    <dd className="text-right font-medium text-ink-950">{profile.areas}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-600">Rating</dt>
                    <dd className="font-medium text-ink-950">
                      ★ {profile.ratingAvg.toFixed(1)} ({stats.reviews})
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setTab("profile")}
                  className="mt-4 w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm font-medium text-ink-900 hover:bg-mist-50"
                >
                  Edit profile
                </button>
              </Panel>

              <Panel title="Services" description={`${stats.liveServices} live on Webypixels`}>
                {services.filter((s) => s.active).length === 0 ? (
                  <EmptyState title="No live services" description="Add your first listing." />
                ) : (
                  <ul className="space-y-2">
                    {services
                      .filter((s) => s.active)
                      .slice(0, 3)
                      .map((service) => (
                        <li
                          key={service.id}
                          className="flex items-center justify-between gap-3 border-b border-ink-900/6 pb-2 last:border-0 last:pb-0"
                        >
                          <span className="truncate font-medium text-ink-950">{service.title}</span>
                          <span className="shrink-0 text-sm text-ink-700">
                            {formatPrice(service.priceCents)}
                          </span>
                        </li>
                      ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => setTab("services")}
                  className="mt-4 w-full rounded-lg bg-ink-900 px-3 py-2 text-sm font-semibold text-mist-50"
                >
                  Manage services
                </button>
              </Panel>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "profile" ? (
        <Panel
          title="Business profile"
          description="Public info on your service listings. Your display name is set under Account."
        >
          <ProviderProfileForm
            initial={{
              bio: profile.bio,
              city: profile.city,
              areas: profile.areas,
            }}
          />
        </Panel>
      ) : null}

      {tab === "services" ? (
        <Panel
          title="Services & pricing"
          description="Set your base prices in PKR. Admin applies Bridge fees on top for customer-facing prices."
        >
          <ProviderServicesManager categories={categories} initialServices={services} embedded />
        </Panel>
      ) : null}

      {tab === "jobs" ? (
        <Panel title="Bridge assignments" description="Jobs assigned to you through Webypixels">
          <FilterBar>
            <FieldLabel label="Search" className="min-w-[200px] flex-1">
              <input
                type="search"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Service, customer, city…"
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="Status" className="min-w-[140px]">
              <select value={jobStatus} onChange={(e) => setJobStatus(e.target.value)} className={selectClass}>
                <option value="">All statuses</option>
                {jobStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.replace("_", " ")}
                  </option>
                ))}
              </select>
            </FieldLabel>
          </FilterBar>

          <p className="mt-4 text-xs text-ink-600">
            Showing {filteredJobs.length} of {bookings.length} jobs
          </p>

          <div className="mt-4 space-y-4">
            {filteredJobs.map((booking) => (
              <article
                key={booking.id}
                className="rounded-xl border border-ink-900/8 bg-mist-50/40 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill
                        label={booking.status.replace("_", " ")}
                        tone={bookingStatusTone(booking.status)}
                      />
                      <span className="text-xs text-ink-600">
                        {new Date(booking.createdAt).toLocaleDateString("en-PK", {
                          dateStyle: "medium",
                        })}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-ink-950">{booking.serviceTitle}</h3>
                    <p className="mt-1 text-sm text-ink-700">
                      {booking.customerName}
                      {booking.customerPhone ? ` · ${booking.customerPhone}` : ""}
                    </p>
                    <p className="text-sm text-ink-700">
                      {booking.address}, {booking.city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-[0.1em] text-ink-600">Your payout basis</p>
                    <p className="font-display text-xl text-ink-950">
                      {formatPrice(booking.subtotalCents)}
                    </p>
                  </div>
                </div>
                {booking.notes ? (
                  <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm text-ink-700">
                    Customer notes: {booking.notes}
                  </p>
                ) : null}
                <BookingActions
                  bookingId={booking.id}
                  path="BRIDGE"
                  status={booking.status}
                  role="PROVIDER"
                />
              </article>
            ))}
            {filteredJobs.length === 0 ? (
              <EmptyState
                title={bookings.length === 0 ? "No Bridge jobs yet" : "No jobs match these filters"}
                description={
                  bookings.length === 0
                    ? "Admin assigns Bridge bookings to you — they will show up here."
                    : undefined
                }
              />
            ) : null}
          </div>
        </Panel>
      ) : null}

      {tab === "account" ? (
        <AccountSettingsForm
          account={accountData}
          onSaved={(updated) => {
            setAccountData(updated);
            setDisplayName(updated.name);
          }}
        />
      ) : null}
    </DashboardShell>
  );
}
