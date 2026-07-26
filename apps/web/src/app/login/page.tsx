"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const [email, setEmail] = useState("customer@webypixels.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }
    const role = data.user.role as string;
    if (next !== "/dashboard") {
      router.push(next);
    } else if (role === "ADMIN") {
      router.push("/admin");
    } else if (role === "PROVIDER") {
      router.push("/provider");
    } else {
      router.push("/dashboard");
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md border border-ink-900/10 bg-white/80 p-6 shadow-lift sm:p-8">
      <h1 className="font-display text-3xl text-ink-950">Sign in</h1>
      <p className="mt-2 text-sm text-ink-700/85">Demo password for all accounts: demo1234</p>

      <label className="mt-6 block text-sm font-medium">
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
        Password
        <input
          type="password"
          required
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
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <div className="mt-6 space-y-1 text-xs text-ink-600">
        <p>customer@webypixels.app</p>
        <p>provider@webypixels.app</p>
        <p>admin@webypixels.app</p>
      </div>

      <p className="mt-6 text-sm text-ink-700">
        New here?{" "}
        <Link href="/register" className="font-semibold text-ink-950 underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="px-4 py-14 sm:px-6">
      <Suspense fallback={<div className="mx-auto max-w-md p-8">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
