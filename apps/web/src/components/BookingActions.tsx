"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  bookingId: string;
  path: "BRIDGE" | "DIRECT";
  status: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
  providers?: { id: string; name: string }[];
};

export function BookingActions({ bookingId, path, status, role, providers = [] }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [providerId, setProviderId] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function update(body: Record<string, string>) {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Update failed");
      return;
    }
    router.refresh();
  }

  const buttons: { label: string; body: Record<string, string> }[] = [];

  if (role === "CUSTOMER" && path === "BRIDGE") {
    if (["PENDING", "ASSIGNED"].includes(status)) {
      buttons.push({ label: "Cancel", body: { status: "CANCELLED" } });
    }
    if (status === "COMPLETED") {
      buttons.push({ label: "Open dispute", body: { status: "DISPUTED" } });
    }
  }

  if (role === "PROVIDER" && path === "BRIDGE") {
    if (status === "ASSIGNED") buttons.push({ label: "Accept job", body: { status: "ACCEPTED" } });
    if (status === "ACCEPTED") buttons.push({ label: "Start job", body: { status: "IN_PROGRESS" } });
    if (status === "IN_PROGRESS") buttons.push({ label: "Mark completed", body: { status: "COMPLETED" } });
  }

  if (role === "ADMIN" && path === "BRIDGE") {
    if (status === "PENDING" || status === "ASSIGNED") {
      // assign handled separately
    }
    if (status === "DISPUTED") {
      buttons.push({ label: "Resolve as completed", body: { status: "COMPLETED" } });
      buttons.push({ label: "Cancel disputed job", body: { status: "CANCELLED" } });
    }
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        {role === "ADMIN" && path === "BRIDGE" && ["PENDING", "ASSIGNED"].includes(status) && (
          <>
            <select
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}
              className="border border-ink-900/15 bg-white px-2 py-1.5 text-sm"
            >
              <option value="">Select provider…</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={loading || !providerId}
              onClick={() => update({ providerId, status: "ASSIGNED" })}
              className="rounded-md bg-ink-900 px-3 py-1.5 text-sm font-semibold text-mist-50 disabled:opacity-60"
            >
              Assign provider
            </button>
          </>
        )}
        {buttons.map((btn) => (
          <button
            key={btn.label}
            type="button"
            disabled={loading}
            onClick={() => update(btn.body)}
            className="rounded-md border border-ink-900/15 bg-white px-3 py-1.5 text-sm font-medium text-ink-900 hover:bg-mist-100 disabled:opacity-60"
          >
            {btn.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-clay-600">{error}</p>}
    </div>
  );
}
