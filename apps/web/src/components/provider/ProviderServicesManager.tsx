"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldLabel, inputClass, selectClass } from "@/components/admin/AdminUi";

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

type Props = {
  categories: Category[];
  initialServices: ServiceRow[];
  embedded?: boolean;
};

export function ProviderServicesManager({ categories, initialServices, embedded = false }: Props) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    categoryId: categories[0]?.id ?? "",
    title: "",
    description: "",
    pricePkr: "",
    priceUnit: "VISIT" as "FIXED" | "HOURLY" | "VISIT",
  });

  function resetForm() {
    setEditingId(null);
    setForm({
      categoryId: categories[0]?.id ?? "",
      title: "",
      description: "",
      pricePkr: "",
      priceUnit: "VISIT",
    });
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const payload = {
      categoryId: form.categoryId,
      title: form.title,
      description: form.description,
      priceCents: Math.round(Number(form.pricePkr) * 100),
      priceUnit: form.priceUnit,
    };

    try {
      const res = await fetch(
        editingId ? `/api/provider/services/${editingId}` : "/api/provider/services",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      router.refresh();
      if (editingId) {
        setServices((prev) => prev.map((s) => (s.id === editingId ? data.service : s)));
      } else {
        setServices((prev) => [data.service, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(id: string, active: boolean) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/provider/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setServices((prev) => prev.map((s) => (s.id === id ? data.service : s)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(service: ServiceRow) {
    setEditingId(service.id);
    setForm({
      categoryId: service.category.id,
      title: service.title,
      description: service.description,
      pricePkr: String(Math.round(service.priceCents / 100)),
      priceUnit: service.priceUnit as "FIXED" | "HOURLY" | "VISIT",
    });
  }

  return (
    <div className={embedded ? "space-y-6" : "mt-6 space-y-6"}>
      <form
        onSubmit={saveService}
        className={
          embedded
            ? "rounded-xl border border-ink-900/8 bg-mist-50/50 p-5"
            : "border border-ink-900/10 bg-white/80 p-5 shadow-lift"
        }
      >
        <h3 className="text-lg font-semibold text-ink-950">
          {editingId ? "Edit service" : "Add a new service"}
        </h3>
        <p className="mt-1 text-sm text-ink-700/80">
          Set your base price in PKR. Bridge bookings use this as the provider payout basis.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <FieldLabel label="Category">
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className={selectClass}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FieldLabel>
          <FieldLabel label="Price unit">
            <select
              value={form.priceUnit}
              onChange={(e) =>
                setForm({ ...form, priceUnit: e.target.value as typeof form.priceUnit })
              }
              className={selectClass}
            >
              <option value="VISIT">Per visit</option>
              <option value="FIXED">Fixed job</option>
              <option value="HOURLY">Hourly</option>
            </select>
          </FieldLabel>
          <FieldLabel label="Title" className="md:col-span-2">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="Description" className="md:col-span-2">
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </FieldLabel>
          <FieldLabel label="Base price (PKR)">
            <input
              required
              type="number"
              min={100}
              value={form.pricePkr}
              onChange={(e) => setForm({ ...form, pricePkr: e.target.value })}
              className={inputClass}
            />
          </FieldLabel>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-brass-500 px-4 py-2.5 text-sm font-semibold text-ink-950 disabled:opacity-60"
          >
            {loading ? "Saving…" : editingId ? "Update service" : "Publish service"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md border border-ink-900/15 px-4 py-2.5 text-sm font-medium"
            >
              Cancel edit
            </button>
          ) : null}
        </div>
        {error ? <p className="mt-3 text-sm text-clay-600">{error}</p> : null}
      </form>

      <div className="grid gap-3 lg:grid-cols-2">
        {services.map((service) => (
          <article
            key={service.id}
            className={`rounded-xl border p-4 ${
              service.active
                ? "border-ink-900/10 bg-white shadow-sm"
                : "border-stone-300 bg-stone-50 opacity-80"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-ink-600">{service.category.name}</p>
                <h4 className="mt-1 font-semibold text-ink-950">{service.title}</h4>
                <p className="mt-2 text-sm text-ink-700">{service.description}</p>
                <p className="mt-3 font-display text-xl text-ink-900">
                  Rs {Math.round(service.priceCents / 100).toLocaleString()}
                  {service.priceUnit === "HOURLY" ? "/hr" : service.priceUnit === "VISIT" ? " visit" : ""}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${service.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}
              >
                {service.active ? "Live" : "Hidden"}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startEdit(service)}
                className="rounded-md border border-ink-900/15 px-3 py-1.5 text-sm"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => toggleActive(service.id, !service.active)}
                className="rounded-md border border-ink-900/15 px-3 py-1.5 text-sm"
              >
                {service.active ? "Hide" : "Publish"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
