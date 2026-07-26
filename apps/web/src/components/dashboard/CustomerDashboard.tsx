"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DIRECT_PRICE_LABEL } from "@webypixels/shared";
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
import { BookingTimeline } from "@/components/dashboard/CustomerDashboardParts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AccountSettingsForm,
  type AccountData,
} from "@/components/dashboard/AccountSettingsForm";
import { ReviewForm } from "@/components/reviews/ReviewForm";

type BookingRow = {
  id: string;
  path: "BRIDGE" | "DIRECT";
  status: string;
  serviceTitle: string;
  categoryName: string;
  address: string;
  city: string;
  notes: string | null;
  totalCents: number;
  createdAt: string;
  scheduledFor: string | null;
  providerName: string | null;
  providerPhone: string | null;
  providerEmail: string | null;
  showContact: boolean;
  canReview: boolean;
  review: {
    rating: number;
    comment: string;
    authorName: string;
    createdAt: string;
  } | null;
};

type Stats = {
  activeCount: number;
  completedCount: number;
  totalCount: number;
  bridgeCount: number;
  directCount: number;
  pendingCount: number;
};

type Props = {
  userName: string;
  account: AccountData;
  stats: Stats;
  bookings: BookingRow[];
};

const nav = [
  { id: "overview", label: "Overview", hint: "Your activity" },
  { id: "requests", label: "My requests", hint: "Track all bookings" },
  { id: "account", label: "Account", hint: "Name, email & password" },
] as const;

type Tab = (typeof nav)[number]["id"];

export function CustomerDashboard({ userName, account, stats, bookings }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [displayName, setDisplayName] = useState(userName);
  const [accountData, setAccountData] = useState(account);
  const [filter, setFilter] = useState<"all" | "active" | "history">("all");
  const [search, setSearch] = useState("");
  const [pathFilter, setPathFilter] = useState<"" | "BRIDGE" | "DIRECT">("");

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const active = ["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DISPUTED"];
    const history = ["COMPLETED", "CANCELLED"];

    return bookings.filter((booking) => {
      if (filter === "active" && !active.includes(booking.status)) return false;
      if (filter === "history" && !history.includes(booking.status)) return false;
      if (pathFilter && booking.path !== pathFilter) return false;
      if (q) {
        const haystack =
          `${booking.serviceTitle} ${booking.categoryName} ${booking.city} ${booking.status}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, filter, pathFilter, search]);

  const recentActive = bookings.filter((b) =>
    ["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DISPUTED"].includes(b.status)
  );

  const headerActions = (
    <div className="flex items-center gap-2">
      <Link
        href="/services"
        className="rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-brass-400"
      >
        + New request
      </Link>
      <Link
        href="/services"
        className="hidden rounded-lg border border-ink-900/12 px-3 py-2 text-sm font-medium text-ink-800 hover:bg-mist-50 sm:inline-flex"
      >
        Browse services
      </Link>
    </div>
  );

  return (
    <DashboardShell
      roleLabel="Customer"
      deskTitle="My account"
      userName={displayName}
      subtitle="Track Bridge jobs and Direct contacts in one place."
      nav={nav.map((item) => ({
        ...item,
        badge: item.id === "requests" && stats.activeCount > 0 ? stats.activeCount : undefined,
      }))}
      tab={tab}
      onTabChange={(id) => setTab(id as Tab)}
      headerEyebrow="Customer dashboard"
      headerActions={headerActions}
      footerLink={{ href: "/services", label: "← Browse services" }}
    >
      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active requests" value={stats.activeCount} hint="In progress" accent="amber" />
            <StatCard label="Completed" value={stats.completedCount} accent="emerald" />
            <StatCard label="Bridge bookings" value={stats.bridgeCount} accent="ink" />
            <StatCard label="All time" value={stats.totalCount} hint={`${stats.directCount} direct`} accent="brass" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel
              title="Active requests"
              description="Jobs that still need attention"
              action={
                recentActive.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTab("requests");
                      setFilter("active");
                    }}
                    className="text-sm font-semibold text-ink-800 hover:text-ink-950"
                  >
                    View all →
                  </button>
                ) : null
              }
            >
              {recentActive.length === 0 ? (
                <EmptyState
                  title="No active requests"
                  description="Book a service to get started."
                />
              ) : (
                <ul className="space-y-3">
                  {recentActive.slice(0, 4).map((booking) => (
                    <li
                      key={booking.id}
                      className="rounded-lg border border-ink-900/8 bg-mist-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusPill label={booking.path} tone="info" />
                            <StatusPill
                              label={booking.status.replace("_", " ")}
                              tone={bookingStatusTone(booking.status)}
                            />
                          </div>
                          <p className="mt-2 font-semibold text-ink-950">{booking.serviceTitle}</p>
                          <p className="text-sm text-ink-700">
                            {booking.city} ·{" "}
                            {new Date(booking.createdAt).toLocaleDateString("en-PK", {
                              dateStyle: "medium",
                            })}
                          </p>
                        </div>
                        <p className="font-display text-lg text-ink-900">
                          {booking.path === "BRIDGE"
                            ? formatPrice(booking.totalCents)
                            : DIRECT_PRICE_LABEL}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel title="How it works" description="Your booking paths">
                <div className="space-y-4 text-sm text-ink-700">
                  <div className="rounded-lg border border-ink-900/8 bg-ink-900 p-4 text-mist-50">
                    <p className="font-semibold text-brass-300">Bridge</p>
                    <p className="mt-1 leading-relaxed text-mist-200/90">
                      Webypixels assigns a provider and stands behind the job. You see the full Bridge
                      price upfront.
                    </p>
                  </div>
                  <div className="rounded-lg border border-ink-900/8 bg-white p-4">
                    <p className="font-semibold text-ink-950">Direct</p>
                    <p className="mt-1 leading-relaxed text-ink-700">
                      Contact the provider directly. Price is agreed between you — Webypixels is not
                      liable for disputes.
                    </p>
                  </div>
                </div>
                <Link
                  href="/services"
                  className="mt-4 inline-flex rounded-lg bg-ink-900 px-4 py-2.5 text-sm font-semibold text-mist-50"
                >
                  Find a service
                </Link>
              </Panel>

              {stats.pendingCount > 0 ? (
                <Panel title="Waiting on Webypixels" description="Unassigned Bridge requests">
                  <p className="text-sm text-ink-700">
                    You have <strong>{stats.pendingCount}</strong> Bridge{" "}
                    {stats.pendingCount === 1 ? "request" : "requests"} waiting for a provider
                    assignment.
                  </p>
                </Panel>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "requests" ? (
        <Panel title="My requests" description="Full history of Bridge and Direct bookings">
          <FilterBar>
            <FieldLabel label="Search" className="min-w-[200px] flex-1">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Service, city, status…"
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="View" className="min-w-[120px]">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as typeof filter)}
                className={selectClass}
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="history">History</option>
              </select>
            </FieldLabel>
            <FieldLabel label="Path" className="min-w-[120px]">
              <select
                value={pathFilter}
                onChange={(e) => setPathFilter(e.target.value as typeof pathFilter)}
                className={selectClass}
              >
                <option value="">All paths</option>
                <option value="BRIDGE">Bridge</option>
                <option value="DIRECT">Direct</option>
              </select>
            </FieldLabel>
          </FilterBar>

          <p className="mt-4 text-xs text-ink-600">
            Showing {filteredBookings.length} of {bookings.length} requests
          </p>

          <div className="mt-4 space-y-4">
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-xl border border-ink-900/8 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill label={booking.path} tone="info" />
                      <StatusPill
                        label={booking.status.replace("_", " ")}
                        tone={bookingStatusTone(booking.status)}
                      />
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-ink-950">{booking.serviceTitle}</h2>
                    <p className="mt-1 text-sm text-ink-700">
                      {booking.categoryName} · {booking.address}, {booking.city}
                    </p>
                    <p className="mt-1 text-xs text-ink-600">
                      Requested{" "}
                      {new Date(booking.createdAt).toLocaleDateString("en-PK", { dateStyle: "medium" })}
                      {booking.scheduledFor
                        ? ` · Scheduled ${new Date(booking.scheduledFor).toLocaleDateString("en-PK", { dateStyle: "medium" })}`
                        : ""}
                    </p>
                    {booking.path === "BRIDGE" && booking.status === "PENDING" && !booking.providerName ? (
                      <p className="mt-2 text-sm text-ink-700">
                        Waiting for Webypixels to assign a provider.
                      </p>
                    ) : null}
                    {booking.providerName ? (
                      <p className="mt-2 text-sm text-ink-700">
                        Provider: {booking.providerName}
                        {booking.showContact && booking.providerPhone
                          ? ` · ${booking.providerPhone}`
                          : ""}
                        {booking.showContact && booking.providerEmail
                          ? ` · ${booking.providerEmail}`
                          : ""}
                      </p>
                    ) : null}
                    {booking.path === "BRIDGE" ? <BookingTimeline status={booking.status} /> : null}
                  </div>
                  <div className="text-right">
                    {booking.path === "BRIDGE" ? (
                      <p className="font-display text-2xl text-ink-900">
                        {formatPrice(booking.totalCents)}
                      </p>
                    ) : (
                      <>
                        <p className="font-display text-2xl text-ink-900">{DIRECT_PRICE_LABEL}</p>
                        <p className="text-xs text-ink-600">Agreed with provider</p>
                      </>
                    )}
                  </div>
                </div>
                {booking.notes ? (
                  <p className="mt-3 rounded-lg bg-mist-50 px-3 py-2 text-sm text-ink-700/80">
                    Notes: {booking.notes}
                  </p>
                ) : null}
                {booking.path === "DIRECT" ? (
                  <p className="mt-3 text-xs text-clay-600">
                    Direct path — Webypixels is not liable for damage, quality, or payment disputes.
                  </p>
                ) : null}
                <BookingActions
                  bookingId={booking.id}
                  path={booking.path}
                  status={booking.status}
                  role="CUSTOMER"
                />
                {booking.canReview && booking.providerName ? (
                  <ReviewForm bookingId={booking.id} providerName={booking.providerName} />
                ) : null}
                {booking.review && !booking.canReview ? (
                  <ReviewForm
                    bookingId={booking.id}
                    providerName={booking.providerName ?? "Provider"}
                    existingReview={booking.review}
                  />
                ) : null}
              </article>
            ))}
            {filteredBookings.length === 0 ? (
              <EmptyState
                title="No requests in this view"
                description="Browse services and book through Bridge or Direct."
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
