"use client";

import Link from "next/link";

const tabs = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "history", label: "History" },
] as const;

export function CustomerDashboardTabs({ current }: { current: string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.key === "all" ? "/dashboard" : `/dashboard?filter=${tab.key}`}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            current === tab.key
              ? "bg-ink-900 text-mist-50"
              : "border border-ink-900/15 bg-white/70 text-ink-800 hover:bg-white"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}

export function StatusBadge({ status, path }: { status: string; path: string }) {
  const tone =
    status === "COMPLETED"
      ? "bg-emerald-100 text-emerald-900"
      : status === "CANCELLED"
        ? "bg-stone-200 text-stone-700"
        : status === "DISPUTED"
          ? "bg-clay-100 text-clay-800"
          : "bg-brass-100 text-ink-900";

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${tone}`}>
      {path} · {status.replace("_", " ")}
    </span>
  );
}

export function BookingTimeline({ status }: { status: string }) {
  const steps = ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "COMPLETED"];
  const order = ["PENDING", ...steps, "DISPUTED", "CANCELLED"];
  const currentIndex = order.indexOf(status);

  if (status === "CANCELLED" || status === "DISPUTED") {
    return (
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-600">
        {status === "CANCELLED" ? "Request cancelled" : "Dispute opened"}
      </p>
    );
  }

  return (
    <ol className="mt-4 flex flex-wrap gap-2">
      {steps.map((step, index) => {
        const done = currentIndex >= order.indexOf(step);
        return (
          <li
            key={step}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              done ? "bg-ink-900 text-mist-50" : "bg-mist-100 text-ink-600"
            }`}
          >
            {step.replace("_", " ")}
          </li>
        );
      })}
    </ol>
  );
}
