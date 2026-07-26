"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldLabel, Panel, StatusPill, inputClass } from "@/components/admin/AdminUi";

export type AccountData = {
  name: string;
  email: string;
  phone: string | null;
  role: string;
};

type Props = {
  account: AccountData;
  onSaved?: (account: AccountData) => void;
};

export function AccountSettingsForm({ account, onSaved }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: account.name,
    email: account.email,
    phone: account.phone ?? "",
    currentPassword: "",
    newPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const payload: Record<string, string | null> = {
        name: form.name,
        email: form.email,
        phone: form.phone.trim() || null,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }

      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setForm((prev) => ({
        ...prev,
        name: data.account.name,
        email: data.account.email,
        phone: data.account.phone ?? "",
        currentPassword: "",
        newPassword: "",
      }));
      setMessage("Account updated. Your sidebar name will refresh on reload.");
      onSaved?.(data.account);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  const roleLabel =
    account.role === "ADMIN"
      ? "Administrator"
      : account.role === "PROVIDER"
        ? "Provider"
        : "Customer";

  return (
    <div className="space-y-6">
      <Panel
        title="Account details"
        description="This is the name shown in your dashboard sidebar and on bookings."
      >
        <div className="mb-4">
          <StatusPill label={roleLabel} tone="info" />
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldLabel label="Full name">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Your display name"
              />
            </FieldLabel>
            <FieldLabel label="Email">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="Phone" className="md:col-span-2">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
                placeholder="Optional — shown to customers when assigned"
              />
            </FieldLabel>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-ink-900 px-5 py-2.5 text-sm font-semibold text-mist-50 disabled:opacity-60"
          >
            {loading ? "Saving…" : "Save account"}
          </button>
          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="text-sm text-clay-600">{error}</p> : null}
        </form>
      </Panel>

      <Panel title="Change password" description="Leave blank to keep your current password.">
        <form
          onSubmit={onSubmit}
          className="grid gap-4 md:grid-cols-2"
        >
          <FieldLabel label="Current password">
            <input
              type="password"
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="New password">
            <input
              type="password"
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className={inputClass}
              minLength={6}
            />
          </FieldLabel>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading || !form.newPassword}
              className="rounded-lg border border-ink-900/12 px-5 py-2.5 text-sm font-semibold text-ink-900 disabled:opacity-60"
            >
              {loading ? "Updating…" : "Update password"}
            </button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
