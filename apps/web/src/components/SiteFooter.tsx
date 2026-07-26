import Link from "next/link";
import { APP_REGION } from "@webypixels/shared";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-20 border-t border-ink-900/10 bg-ink-950 text-mist-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-2xl text-brass-300">Webypixels</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist-200/80">
            A local service bridge for {APP_REGION}. Hire through us for protected jobs, or contact
            providers yourself — the choice stays yours.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-400">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="hover:text-brass-300" href="/services">
                Browse services
              </Link>
            </li>
            <li>
              <Link className="hover:text-brass-300" href="/how-it-works">
                Bridge vs Direct
              </Link>
            </li>
            <li>
              <Link className="hover:text-brass-300" href="/login">
                Customer / provider login
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-400">Liability</p>
          <p className="mt-3 text-sm leading-relaxed text-mist-200/80">
            Webypixels is responsible for Bridge-managed jobs within stated terms. Direct contacts are
            outside our responsibility for damage, quality, or payment disputes.
          </p>
        </div>
      </div>
    </footer>
  );
}
