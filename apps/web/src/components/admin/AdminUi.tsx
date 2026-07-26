import type { ReactNode } from "react";

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const tones = {
    neutral: "bg-mist-200 text-ink-800",
    success: "bg-emerald-100 text-emerald-900",
    warning: "bg-amber-100 text-amber-900",
    danger: "bg-clay-100 text-clay-800",
    info: "bg-sky-100 text-sky-900",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${tones[tone]}`}
    >
      {label}
    </span>
  );
}

export function bookingStatusTone(status: string): "neutral" | "success" | "warning" | "danger" | "info" {
  if (status === "COMPLETED") return "success";
  if (status === "PENDING") return "warning";
  if (status === "DISPUTED") return "danger";
  if (status === "CANCELLED") return "neutral";
  return "info";
}

export function StatCard({
  label,
  value,
  hint,
  accent = "brass",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "brass" | "ink" | "emerald" | "amber";
}) {
  const accents = {
    brass: "from-brass-500/20 to-transparent border-brass-500/30",
    ink: "from-ink-900/10 to-transparent border-ink-900/15",
    emerald: "from-emerald-500/15 to-transparent border-emerald-500/25",
    amber: "from-amber-500/15 to-transparent border-amber-500/25",
  };

  return (
    <div
      className={`rounded-xl border bg-gradient-to-br ${accents[accent]} bg-white p-5 shadow-sm`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-600">{label}</p>
      <p className="mt-2 font-display text-3xl text-ink-950">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-600">{hint}</p> : null}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-ink-900/10 bg-white shadow-sm ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-900/8 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-ink-950">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-ink-600">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-ink-900/8 bg-mist-50/80 p-4">
      <div className="flex flex-wrap items-end gap-3">{children}</div>
    </div>
  );
}

export function FieldLabel({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-xs font-semibold uppercase tracking-[0.08em] text-ink-600 ${className}`}>
      {label}
      <div className="mt-1.5 font-normal normal-case tracking-normal">{children}</div>
    </label>
  );
}

export const inputClass =
  "w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm text-ink-950 shadow-sm outline-none transition focus:border-ink-700 focus:ring-2 focus:ring-ink-900/10";

export const selectClass =
  "w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm text-ink-950 shadow-sm outline-none transition focus:border-ink-700 focus:ring-2 focus:ring-ink-900/10";

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-ink-900/12 bg-mist-50/50 px-6 py-10 text-center">
      <p className="font-medium text-ink-900">{title}</p>
      {description ? <p className="mt-1 text-sm text-ink-600">{description}</p> : null}
    </div>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-ink-900/8">
      <table className="min-w-full divide-y divide-ink-900/8 text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <th
      className={`bg-mist-50 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600 ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-middle text-ink-800 ${className}`}>{children}</td>;
}
