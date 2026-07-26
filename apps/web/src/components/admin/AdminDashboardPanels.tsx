"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { bridgePriceForService, formatPrice } from "@/lib/pricing";
import { BookingActions } from "@/components/BookingActions";
import { AdminShell, type AdminTab } from "@/components/admin/AdminShell";
import {
  EmptyState,
  FieldLabel,
  FilterBar,
  Panel,
  StatCard,
  StatusPill,
  TableWrap,
  Td,
  Th,
  bookingStatusTone,
  inputClass,
  selectClass,
} from "@/components/admin/AdminUi";
import {
  AccountSettingsForm,
  type AccountData,
} from "@/components/dashboard/AccountSettingsForm";

type BookingRow = {
  id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  address: string;
  city: string;
  status: string;
  providerName: string | null;
  subtotalCents: number;
  feeCents: number;
  totalCents: number;
  feePercent: number | null;
  createdAt: string;
};

type ProviderOption = { id: string; name: string };

type ServiceRow = {
  id: string;
  title: string;
  providerId: string;
  providerName: string;
  categoryName: string;
  priceCents: number;
  bridgeFeePercent: number | null;
  featured: boolean;
  featuredOrder: number;
  active: boolean;
};

type Settings = {
  bridgeFeePercent: number;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
};

type Stats = {
  users: number;
  providers: number;
  liveServices: number;
  featured: number;
  pendingJobs: number;
  unassignedJobs: number;
  totalJobs: number;
  completedJobs: number;
  platformRevenueCents: number;
  customFeeServices: number;
};

type Props = {
  adminName: string;
  account: AccountData;
  stats: Stats;
  pendingBookings: BookingRow[];
  bridgeBookings: BookingRow[];
  services: ServiceRow[];
  settings: Settings;
  defaultFeePercent: number;
  providers: ProviderOption[];
};

export function AdminDashboardPanels({
  adminName,
  account,
  stats,
  pendingBookings,
  bridgeBookings,
  services,
  settings,
  defaultFeePercent,
  providers,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [displayName, setDisplayName] = useState(adminName);
  const [accountData, setAccountData] = useState(account);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [serviceFeeDrafts, setServiceFeeDrafts] = useState<Record<string, string>>({});
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceProvider, setServiceProvider] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [serviceFeeFilter, setServiceFeeFilter] = useState<"all" | "custom" | "default">("all");
  const [serviceActiveFilter, setServiceActiveFilter] = useState<"all" | "active" | "inactive">(
    "all"
  );
  const [jobSearch, setJobSearch] = useState("");
  const [jobStatus, setJobStatus] = useState("");
  const [jobAssignment, setJobAssignment] = useState<"all" | "unassigned" | "assigned">("all");
  const [platform, setPlatform] = useState(settings);
  const [serviceRows, setServiceRows] = useState(services);

  const serviceCategories = useMemo(
    () => [...new Set(serviceRows.map((s) => s.categoryName))].sort(),
    [serviceRows]
  );

  const filteredServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    return serviceRows.filter((service) => {
      if (serviceProvider && service.providerId !== serviceProvider) return false;
      if (serviceCategory && service.categoryName !== serviceCategory) return false;
      if (serviceFeeFilter === "custom" && service.bridgeFeePercent == null) return false;
      if (serviceFeeFilter === "default" && service.bridgeFeePercent != null) return false;
      if (serviceActiveFilter === "active" && !service.active) return false;
      if (serviceActiveFilter === "inactive" && service.active) return false;
      if (q) {
        const haystack = `${service.title} ${service.providerName} ${service.categoryName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    serviceRows,
    serviceSearch,
    serviceProvider,
    serviceCategory,
    serviceFeeFilter,
    serviceActiveFilter,
  ]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return bridgeBookings.filter((booking) => {
      if (jobStatus && booking.status !== jobStatus) return false;
      if (jobAssignment === "unassigned" && booking.providerName) return false;
      if (jobAssignment === "assigned" && !booking.providerName) return false;
      if (q) {
        const haystack =
          `${booking.serviceTitle} ${booking.customerName} ${booking.city} ${booking.status}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [bridgeBookings, jobSearch, jobStatus, jobAssignment]);

  const jobStatuses = useMemo(
    () => [...new Set(bridgeBookings.map((b) => b.status))].sort(),
    [bridgeBookings]
  );

  async function saveServiceFee(serviceId: string) {
    const raw = serviceFeeDrafts[serviceId];
    const value = raw === "" || raw === undefined ? null : Number(raw);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, bridgeFeePercent: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fee update failed");
      setServiceRows((prev) =>
        prev.map((s) =>
          s.id === serviceId ? { ...s, bridgeFeePercent: data.service.bridgeFeePercent } : s
        )
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fee update failed");
    } finally {
      setLoading(false);
    }
  }

  async function patchService(serviceId: string, body: Record<string, unknown>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, ...body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setServiceRows((prev) => prev.map((s) => (s.id === serviceId ? { ...s, ...body } : s)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function savePlatform(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(platform),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setPlatform(data.settings);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  function clearServiceFilters() {
    setServiceSearch("");
    setServiceProvider("");
    setServiceCategory("");
    setServiceFeeFilter("all");
    setServiceActiveFilter("all");
  }

  const hasServiceFilters =
    serviceSearch ||
    serviceProvider ||
    serviceCategory ||
    serviceFeeFilter !== "all" ||
    serviceActiveFilter !== "all";

  return (
    <AdminShell
      adminName={displayName}
      tab={tab}
      onTabChange={setTab}
      pendingJobs={stats.pendingJobs}
    >
      {error ? (
        <div className="mb-4 rounded-lg border border-clay-500/30 bg-clay-100/40 px-4 py-3 text-sm text-clay-800">
          {error}
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total users" value={stats.users} hint="Customers & providers" accent="ink" />
            <StatCard label="Providers" value={stats.providers} hint="Registered pros" accent="emerald" />
            <StatCard
              label="Live services"
              value={stats.liveServices}
              hint={`${stats.customFeeServices} with custom fee`}
              accent="brass"
            />
            <StatCard
              label="Platform revenue"
              value={formatPrice(stats.platformRevenueCents)}
              hint="Bridge fees collected"
              accent="amber"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Open jobs"
              value={stats.pendingJobs}
              hint="Needs action"
              accent="amber"
            />
            <StatCard
              label="Unassigned"
              value={stats.unassignedJobs}
              hint="Awaiting provider pick"
              accent="amber"
            />
            <StatCard label="Total Bridge jobs" value={stats.totalJobs} accent="ink" />
            <StatCard label="Completed" value={stats.completedJobs} accent="emerald" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel
              title="Needs attention"
              description="Pending, assigned, or disputed Bridge jobs"
              action={
                stats.pendingJobs > 0 ? (
                  <button
                    type="button"
                    onClick={() => setTab("jobs")}
                    className="text-sm font-semibold text-ink-800 hover:text-ink-950"
                  >
                    View all jobs →
                  </button>
                ) : null
              }
            >
              {pendingBookings.length === 0 ? (
                <EmptyState
                  title="All caught up"
                  description="No Bridge jobs need attention right now."
                />
              ) : (
                <div className="space-y-3">
                  {pendingBookings.slice(0, 5).map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-lg border border-ink-900/8 bg-mist-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusPill
                              label={booking.status.replace("_", " ")}
                              tone={bookingStatusTone(booking.status)}
                            />
                            {!booking.providerName ? (
                              <StatusPill label="Unassigned" tone="warning" />
                            ) : null}
                          </div>
                          <p className="mt-2 font-semibold text-ink-950">{booking.serviceTitle}</p>
                          <p className="mt-1 text-sm text-ink-700">
                            {booking.customerName} · {booking.city}
                          </p>
                        </div>
                        <p className="font-display text-lg text-ink-900">
                          {formatPrice(booking.totalCents)}
                        </p>
                      </div>
                      {["PENDING", "ASSIGNED", "DISPUTED"].includes(booking.status) ? (
                        <BookingActions
                          bookingId={booking.id}
                          path="BRIDGE"
                          status={booking.status}
                          role="ADMIN"
                          providers={providers}
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel title="Platform settings" description="Quick snapshot">
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 border-b border-ink-900/6 pb-3">
                    <dt className="text-ink-600">Default Bridge fee</dt>
                    <dd className="font-semibold text-ink-950">{defaultFeePercent}%</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-ink-900/6 pb-3">
                    <dt className="text-ink-600">Featured services</dt>
                    <dd className="font-semibold text-ink-950">{stats.featured}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-600">Custom fee overrides</dt>
                    <dd className="font-semibold text-ink-950">{stats.customFeeServices}</dd>
                  </div>
                </dl>
                <div className="mt-5 grid gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("serviceFees")}
                    className="rounded-lg border border-ink-900/10 px-3 py-2 text-left text-sm font-medium text-ink-900 hover:bg-mist-50"
                  >
                    Manage service fees
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("homepage")}
                    className="rounded-lg border border-ink-900/10 px-3 py-2 text-left text-sm font-medium text-ink-900 hover:bg-mist-50"
                  >
                    Edit homepage copy
                  </button>
                </div>
              </Panel>

              <Panel title="Recent jobs" description="Latest Bridge bookings">
                {bridgeBookings.length === 0 ? (
                  <EmptyState title="No bookings yet" />
                ) : (
                  <ul className="space-y-3">
                    {bridgeBookings.slice(0, 4).map((booking) => (
                      <li
                        key={booking.id}
                        className="flex items-center justify-between gap-3 border-b border-ink-900/6 pb-3 last:border-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink-950">{booking.serviceTitle}</p>
                          <p className="text-xs text-ink-600">
                            {new Date(booking.createdAt).toLocaleDateString("en-PK", {
                              month: "short",
                              day: "numeric",
                            })}{" "}
                            · {booking.customerName}
                          </p>
                        </div>
                        <StatusPill
                          label={booking.status.replace("_", " ")}
                          tone={bookingStatusTone(booking.status)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "serviceFees" ? (
        <div className="space-y-5">
          <Panel
            title="Service fee management"
            description={`Set Bridge fee % per provider service. Blank uses the platform default (${defaultFeePercent}%).`}
          >
            <FilterBar>
              <FieldLabel label="Search" className="min-w-[200px] flex-1">
                <input
                  type="search"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Service, provider, category…"
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="Provider" className="min-w-[160px]">
                <select
                  value={serviceProvider}
                  onChange={(e) => setServiceProvider(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All providers</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </FieldLabel>
              <FieldLabel label="Category" className="min-w-[140px]">
                <select
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All categories</option>
                  {serviceCategories.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </FieldLabel>
              <FieldLabel label="Fee type" className="min-w-[140px]">
                <select
                  value={serviceFeeFilter}
                  onChange={(e) =>
                    setServiceFeeFilter(e.target.value as "all" | "custom" | "default")
                  }
                  className={selectClass}
                >
                  <option value="all">All fees</option>
                  <option value="custom">Custom fee set</option>
                  <option value="default">Using default</option>
                </select>
              </FieldLabel>
              <FieldLabel label="Status" className="min-w-[120px]">
                <select
                  value={serviceActiveFilter}
                  onChange={(e) =>
                    setServiceActiveFilter(e.target.value as "all" | "active" | "inactive")
                  }
                  className={selectClass}
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </FieldLabel>
              {hasServiceFilters ? (
                <button
                  type="button"
                  onClick={clearServiceFilters}
                  className="rounded-lg border border-ink-900/12 px-3 py-2 text-sm font-medium text-ink-800"
                >
                  Clear
                </button>
              ) : null}
            </FilterBar>

            <p className="mt-4 text-xs text-ink-600">
              Showing {filteredServices.length} of {serviceRows.length} services
            </p>

            {filteredServices.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title={
                    serviceRows.length === 0
                      ? "No provider services yet"
                      : "No services match these filters"
                  }
                />
              </div>
            ) : (
              <div className="mt-4">
                <TableWrap>
                  <thead>
                    <tr>
                      <Th>Service</Th>
                      <Th>Provider</Th>
                      <Th>Listed price</Th>
                      <Th>Bridge price</Th>
                      <Th>Fee %</Th>
                      <Th className="text-right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-900/6 bg-white">
                    {filteredServices.map((service) => {
                      const effectiveFee = service.bridgeFeePercent ?? defaultFeePercent;
                      const bridgeTotal = bridgePriceForService(
                        service.priceCents,
                        service.bridgeFeePercent,
                        defaultFeePercent
                      ).totalCents;

                      return (
                        <tr key={service.id} className="hover:bg-mist-50/70">
                          <Td>
                            <p className="font-medium text-ink-950">{service.title}</p>
                            <p className="text-xs text-ink-600">
                              {service.categoryName}
                              {!service.active ? " · Inactive" : ""}
                            </p>
                          </Td>
                          <Td>{service.providerName}</Td>
                          <Td>{formatPrice(service.priceCents)}</Td>
                          <Td>
                            <span className="font-semibold text-ink-950">
                              {formatPrice(bridgeTotal)}
                            </span>
                            {service.bridgeFeePercent == null ? (
                              <span className="ml-1 text-xs text-ink-500">(default)</span>
                            ) : null}
                          </Td>
                          <Td>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              placeholder={String(defaultFeePercent)}
                              defaultValue={service.bridgeFeePercent ?? ""}
                              onChange={(e) =>
                                setServiceFeeDrafts((prev) => ({
                                  ...prev,
                                  [service.id]: e.target.value,
                                }))
                              }
                              className={`${inputClass} max-w-[88px]`}
                            />
                            <p className="mt-1 text-[11px] text-ink-500">Current {effectiveFee}%</p>
                          </Td>
                          <Td className="text-right">
                            <div className="flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                disabled={loading}
                                onClick={() => saveServiceFee(service.id)}
                                className="rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-mist-50 disabled:opacity-60"
                              >
                                Save
                              </button>
                              {service.bridgeFeePercent != null ? (
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={() => {
                                    setServiceFeeDrafts((prev) => ({ ...prev, [service.id]: "" }));
                                    patchService(service.id, { bridgeFeePercent: null });
                                  }}
                                  className="rounded-lg border border-ink-900/12 px-3 py-1.5 text-xs font-medium text-ink-800 disabled:opacity-60"
                                >
                                  Reset
                                </button>
                              ) : null}
                            </div>
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </TableWrap>
              </div>
            )}
          </Panel>
        </div>
      ) : null}

      {tab === "jobs" ? (
        <Panel
          title="Bridge jobs"
          description="Assign providers to incoming bookings and track job status."
        >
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
            <FieldLabel label="Assignment" className="min-w-[140px]">
              <select
                value={jobAssignment}
                onChange={(e) =>
                  setJobAssignment(e.target.value as "all" | "unassigned" | "assigned")
                }
                className={selectClass}
              >
                <option value="all">All</option>
                <option value="unassigned">Unassigned</option>
                <option value="assigned">Assigned</option>
              </select>
            </FieldLabel>
          </FilterBar>

          <p className="mt-4 text-xs text-ink-600">
            Showing {filteredJobs.length} of {bridgeBookings.length} jobs
          </p>

          {filteredJobs.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No jobs match these filters" />
            </div>
          ) : (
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
                      <h3 className="mt-2 text-lg font-semibold text-ink-950">
                        {booking.serviceTitle}
                      </h3>
                      <p className="mt-1 text-sm text-ink-700">
                        {booking.customerName} · {booking.customerEmail}
                      </p>
                      <p className="text-sm text-ink-700">
                        {booking.address}, {booking.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-xl text-ink-950">
                        {formatPrice(booking.totalCents)}
                      </p>
                      <p className="text-xs text-ink-600">
                        Provider {formatPrice(booking.subtotalCents)}
                      </p>
                      <div className="mt-2">
                        <StatusPill
                          label={booking.providerName ?? "Unassigned"}
                          tone={booking.providerName ? "info" : "warning"}
                        />
                      </div>
                    </div>
                  </div>
                  {["PENDING", "ASSIGNED", "DISPUTED"].includes(booking.status) ? (
                    <BookingActions
                      bookingId={booking.id}
                      path="BRIDGE"
                      status={booking.status}
                      role="ADMIN"
                      providers={providers}
                    />
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </Panel>
      ) : null}

      {tab === "featured" ? (
        <Panel
          title="Featured services"
          description="Control which services appear on the homepage and their display order."
        >
          {serviceRows.length === 0 ? (
            <EmptyState title="No services to feature" />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Service</Th>
                  <Th>Category</Th>
                  <Th>Provider</Th>
                  <Th>Order</Th>
                  <Th className="text-right">Featured</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/6 bg-white">
                {serviceRows.map((service) => (
                  <tr key={service.id} className="hover:bg-mist-50/70">
                    <Td>
                      <p className="font-medium text-ink-950">{service.title}</p>
                      {!service.active ? (
                        <span className="text-xs text-ink-500">Inactive</span>
                      ) : null}
                    </Td>
                    <Td>{service.categoryName}</Td>
                    <Td>{service.providerName}</Td>
                    <Td>
                      <input
                        type="number"
                        min={0}
                        max={99}
                        defaultValue={service.featuredOrder}
                        onBlur={(e) =>
                          patchService(service.id, { featuredOrder: Number(e.target.value) })
                        }
                        className={`${inputClass} max-w-[72px]`}
                      />
                    </Td>
                    <Td className="text-right">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => patchService(service.id, { featured: !service.featured })}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                          service.featured
                            ? "bg-brass-500 text-ink-950"
                            : "border border-ink-900/12 text-ink-800"
                        }`}
                      >
                        {service.featured ? "Featured" : "Feature"}
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Panel>
      ) : null}

      {tab === "homepage" ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <Panel title="Homepage content" description="Public hero section copy">
            <form onSubmit={savePlatform} className="space-y-4">
              <FieldLabel label="Hero eyebrow">
                <input
                  value={platform.heroEyebrow}
                  onChange={(e) => setPlatform({ ...platform, heroEyebrow: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="Hero title">
                <input
                  value={platform.heroTitle}
                  onChange={(e) => setPlatform({ ...platform, heroTitle: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="Hero subtitle">
                <textarea
                  rows={4}
                  value={platform.heroSubtitle}
                  onChange={(e) => setPlatform({ ...platform, heroSubtitle: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-ink-900 px-5 py-2.5 text-sm font-semibold text-mist-50 disabled:opacity-60"
              >
                Save homepage
              </button>
            </form>
          </Panel>

          <Panel title="Default Bridge fee" description="Used when a service has no custom fee">
            <FieldLabel label="Fee percentage">
              <input
                type="number"
                min={0}
                max={50}
                value={platform.bridgeFeePercent}
                onChange={(e) =>
                  setPlatform({ ...platform, bridgeFeePercent: Number(e.target.value) })
                }
                className={inputClass}
              />
            </FieldLabel>
            <p className="mt-3 text-sm text-ink-600">
              New and reset services inherit this rate. Existing custom fees are unchanged until you
              edit them in Service fees.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => savePlatform()}
              className="mt-4 w-full rounded-lg bg-brass-500 px-4 py-2.5 text-sm font-semibold text-ink-950 disabled:opacity-60"
            >
              Save default fee
            </button>
            <Link
              href="/"
              className="mt-3 block text-center text-sm font-medium text-ink-700 hover:text-ink-950"
            >
              Preview homepage →
            </Link>
          </Panel>
        </div>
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
    </AdminShell>
  );
}
