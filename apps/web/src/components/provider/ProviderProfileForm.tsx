"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldLabel, inputClass } from "@/components/admin/AdminUi";

type Props = {
  initial: {
    bio: string;
    city: string;
    areas: string;
  };
};

export function ProviderProfileForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/provider/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: form.bio,
          city: form.city,
          areas: form.areas,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setMessage("Profile updated");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <FieldLabel label="Bio" className="md:col-span-2">
          <textarea
            required
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className={inputClass}
          />
        </FieldLabel>
        <FieldLabel label="City">
          <input
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className={inputClass}
          />
        </FieldLabel>
        <FieldLabel label="Areas covered" className="md:col-span-2">
          <input
            required
            value={form.areas}
            onChange={(e) => setForm({ ...form, areas: e.target.value })}
            className={inputClass}
          />
        </FieldLabel>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-ink-900 px-4 py-2.5 text-sm font-semibold text-mist-50 disabled:opacity-60"
      >
        {loading ? "Saving…" : "Save profile"}
      </button>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="text-sm text-clay-600">{error}</p> : null}
    </form>
  );
}
