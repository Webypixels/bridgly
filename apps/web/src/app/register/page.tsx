"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "PROVIDER">("CUSTOMER");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password, role }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Registration failed");
      return;
    }
    router.push(role === "PROVIDER" ? "/provider" : "/dashboard");
    router.refresh();
  }

  return (
    <div className="px-4 py-14 sm:px-6">
      <form
        onSubmit={onSubmit}
        className="mx-auto w-full max-w-md border border-ink-900/10 bg-white/80 p-6 shadow-lift sm:p-8"
      >
        <h1 className="font-display text-3xl text-ink-950">Create account</h1>
        <p className="mt-2 text-sm text-ink-700/85">Join as a customer or service provider.</p>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setRole("CUSTOMER")}
            className={`border px-3 py-2 text-sm font-semibold ${
              role === "CUSTOMER" ? "border-ink-900 bg-ink-900 text-mist-50" : "border-ink-900/15"
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setRole("PROVIDER")}
            className={`border px-3 py-2 text-sm font-semibold ${
              role === "PROVIDER" ? "border-ink-900 bg-ink-900 text-mist-50" : "border-ink-900/15"
            }`}
          >
            Provider
          </button>
        </div>

        <label className="mt-4 block text-sm font-medium">
          Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full border border-ink-900/15 px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          />
        </label>
        <label className="mt-3 block text-sm font-medium">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border border-ink-900/15 px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          />
        </label>
        <label className="mt-3 block text-sm font-medium">
          Phone
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full border border-ink-900/15 px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          />
        </label>
        <label className="mt-3 block text-sm font-medium">
          Password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border border-ink-900/15 px-3 py-2 outline-none ring-brass-400 focus:ring-2"
          />
        </label>

        {error && <p className="mt-3 text-sm text-clay-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full rounded-md bg-ink-900 px-4 py-3 text-sm font-semibold text-mist-50 hover:bg-ink-800 disabled:opacity-60"
        >
          {loading ? "Creating…" : "Create account"}
        </button>

        <p className="mt-6 text-sm text-ink-700">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-ink-950 underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
