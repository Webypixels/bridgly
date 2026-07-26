"use client";

import Link from "next/link";
import { DEFAULT_CITY, DIRECT_PRICE_LABEL } from "@webypixels/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";

type LiabilityBlock = {
  title: string;
  summary: string;
  covered: readonly string[];
  notCovered: readonly string[];
};

type Props = {
  serviceId: string;
  serviceTitle: string;
  bridgeTotalLabel: string;
  isLoggedIn: boolean;
  isCustomer: boolean;
  bridgeCopy: LiabilityBlock;
  directCopy: LiabilityBlock;
};

export function BookingChooser({
  serviceId,
  serviceTitle,
  bridgeTotalLabel,
  isLoggedIn,
  isCustomer,
  bridgeCopy,
  directCopy,
}: Props) {
  const router = useRouter();
  const [path, setPath] = useState<"BRIDGE" | "DIRECT">("BRIDGE");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(DEFAULT_CITY);
  const [notes, setNotes] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contact, setContact] = useState<{ name: string; phone: string | null; email: string } | null>(
    null
  );

  const copy = path === "BRIDGE" ? bridgeCopy : directCopy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isLoggedIn) {
      router.push(`/login?next=/services/${serviceId}`);
      return;
    }
    if (!isCustomer) {
      setError("Sign in with a customer account to book.");
      return;
    }
    if (!accepted) {
      setError("Please acknowledge the liability terms for this path.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          path,
          address,
          city,
          notes,
          liabilityAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed");
        return;
      }
      if (path === "DIRECT" && data.contact) {
        setContact(data.contact);
      } else {
        router.push(`/dashboard?booked=${data.booking.id}`);
        router.refresh();
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (contact) {
    return (
      <div className="border border-ink-900/10 bg-white/80 p-6 shadow-lift">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">Direct contact</p>
        <h2 className="mt-2 font-display text-2xl text-ink-950">You can reach them now</h2>
        <p className="mt-3 text-sm text-ink-700/85">
          Webypixels is not responsible for damage, quality, payment, or disputes on Direct jobs.
        </p>
        <div className="mt-6 space-y-2 border border-ink-900/10 bg-mist-50 p-4 text-sm">
          <p>
            <span className="font-semibold">Name:</span> {contact.name}
          </p>
          <p>
            <span className="font-semibold">Phone:</span> {contact.phone || "Not listed"}
          </p>
          <p>
            <span className="font-semibold">Email:</span> {contact.email}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-md bg-ink-900 px-4 py-2.5 text-sm font-semibold text-mist-50"
        >
          View my jobs
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="border border-ink-900/10 bg-white/80 p-6 shadow-lift">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">Hire for</p>
      <h2 className="mt-1 text-xl font-semibold text-ink-950">{serviceTitle}</h2>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setPath("BRIDGE");
            setAccepted(false);
          }}
          className={`border px-3 py-3 text-left text-sm transition ${
            path === "BRIDGE"
              ? "border-ink-900 bg-ink-900 text-mist-50"
              : "border-ink-900/15 bg-white text-ink-800 hover:border-ink-900/30"
          }`}
        >
          <span className="block font-semibold">Book via Bridge</span>
          <span className={`mt-1 block text-xs ${path === "BRIDGE" ? "text-mist-200" : "text-ink-600"}`}>
            {bridgeTotalLabel} total
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPath("DIRECT");
            setAccepted(false);
          }}
          className={`border px-3 py-3 text-left text-sm transition ${
            path === "DIRECT"
              ? "border-ink-900 bg-ink-900 text-mist-50"
              : "border-ink-900/15 bg-white text-ink-800 hover:border-ink-900/30"
          }`}
        >
          <span className="block font-semibold">Contact directly</span>
          <span className={`mt-1 block text-xs ${path === "DIRECT" ? "text-mist-200" : "text-ink-600"}`}>
            {DIRECT_PRICE_LABEL}
          </span>
        </button>
      </div>

      <div className="mt-5 border border-ink-900/10 bg-mist-50 p-4">
        <p className="text-sm font-semibold text-ink-950">{copy.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-700/85">{copy.summary}</p>
      </div>

      <label className="mt-4 block text-sm font-medium text-ink-800">
        Service address
        <input
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="mt-1 w-full border border-ink-900/15 bg-white px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          placeholder="Street address"
        />
      </label>

      <label className="mt-3 block text-sm font-medium text-ink-800">
        City
        <input
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="mt-1 w-full border border-ink-900/15 bg-white px-3 py-2 outline-none ring-brass-400 focus:ring-2"
        />
      </label>

      <label className="mt-3 block text-sm font-medium text-ink-800">
        Notes
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 w-full border border-ink-900/15 bg-white px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          placeholder="Describe the issue or timing"
        />
      </label>

      <label className="mt-4 flex items-start gap-3 text-sm text-ink-800">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          className="mt-1"
        />
        <span>
          I understand and accept the {path === "BRIDGE" ? "Bridge" : "Direct"} terms above
          {path === "DIRECT" ? ", including that Webypixels is not liable for Direct jobs" : ""}.
        </span>
      </label>

      {error && <p className="mt-3 text-sm text-clay-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 w-full rounded-md bg-brass-500 px-4 py-3 text-sm font-semibold text-ink-950 transition hover:bg-brass-400 disabled:opacity-60"
      >
        {loading
          ? "Working…"
          : !isLoggedIn
            ? "Sign in to continue"
            : path === "BRIDGE"
              ? "Request Bridge booking"
              : "Reveal contact & continue"}
      </button>
    </form>
  );
}
