import Link from "next/link";
import { APP_REGION } from "@webypixels/shared";
import type { SessionUser } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="relative z-20 border-b border-ink-900/10 bg-mist-50/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-display text-2xl font-semibold tracking-tight text-ink-950 transition group-hover:text-ink-800">
            Webypixels
          </span>
          <span className="hidden text-xs font-medium uppercase tracking-[0.18em] text-ink-700/70 sm:inline">
            {APP_REGION}
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm font-medium text-ink-800 sm:gap-2">
          <Link className="rounded-md px-2 py-1.5 hover:bg-ink-900/5 sm:px-3" href="/services">
            Services
          </Link>
          <Link className="rounded-md px-2 py-1.5 hover:bg-ink-900/5 sm:px-3" href="/how-it-works">
            How it works
          </Link>
          {user?.role === "CUSTOMER" && (
            <Link className="rounded-md px-2 py-1.5 hover:bg-ink-900/5 sm:px-3" href="/dashboard">
              My requests
            </Link>
          )}
          {user?.role === "PROVIDER" && (
            <Link className="rounded-md px-2 py-1.5 hover:bg-ink-900/5 sm:px-3" href="/provider">
              Provider
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link className="rounded-md px-2 py-1.5 hover:bg-ink-900/5 sm:px-3" href="/admin">
              Admin
            </Link>
          )}
          {user ? (
            <div className="ml-1 flex items-center gap-2 border-l border-ink-900/10 pl-3">
              <span className="hidden max-w-[10rem] truncate text-ink-700 sm:inline">{user.name}</span>
              <LogoutButton />
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-1 rounded-md bg-ink-900 px-3 py-1.5 text-mist-50 transition hover:bg-ink-800"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
