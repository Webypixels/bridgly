import Link from "next/link";
import { APP_REGION, DEFAULT_CITY, LIABILITY_COPY } from "@webypixels/shared";

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-600">How Webypixels works</p>
      <h1 className="mt-3 font-display text-4xl text-ink-950 sm:text-5xl">One marketplace. Two commitments.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700/85">
        We list services across {DEFAULT_CITY} and {APP_REGION}. Bridge bookings show a fixed price
        through Webypixels. Direct contact means the provider sets the rate.
      </p>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <article className="border border-ink-900/10 bg-ink-900 p-6 text-mist-50 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-300">Path A</p>
          <h2 className="mt-2 font-display text-3xl">{LIABILITY_COPY.bridge.title}</h2>
          <p className="mt-4 leading-relaxed text-mist-200/90">{LIABILITY_COPY.bridge.summary}</p>
          <ul className="mt-6 space-y-2 text-sm">
            {LIABILITY_COPY.bridge.covered.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-brass-300">+</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-mist-200/70">
            One fixed Bridge price — book and pay through Webypixels.
          </p>
        </article>

        <article className="border border-ink-900/10 bg-white/70 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">Path B</p>
          <h2 className="mt-2 font-display text-3xl text-ink-950">{LIABILITY_COPY.direct.title}</h2>
          <p className="mt-4 leading-relaxed text-ink-700/85">{LIABILITY_COPY.direct.summary}</p>
          <ul className="mt-6 space-y-2 text-sm text-ink-800">
            {LIABILITY_COPY.direct.notCovered.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-clay-500">–</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-600">
            You must acknowledge this before contact details are revealed.
          </p>
        </article>
      </div>

      <ol className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          {
            step: "01",
            title: "Pick a service",
            body: "Browse categories and compare Bridge prices in PKR from verified providers in Swat.",
          },
          {
            step: "02",
            title: "Choose Bridge or Direct",
            body: "Bridge: fixed price through Webypixels. Direct: contact the provider and agree their rate yourself.",
          },
          {
            step: "03",
            title: "Get it done",
            body: "Track Bridge jobs in your dashboard. Direct jobs stay between you and the provider.",
          },
        ].map((item) => (
          <li key={item.step} className="border border-ink-900/10 bg-white/55 p-5">
            <p className="font-display text-2xl text-brass-600">{item.step}</p>
            <p className="mt-2 text-lg font-semibold text-ink-950">{item.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-700/80">{item.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12">
        <Link
          href="/services"
          className="inline-flex rounded-md bg-ink-900 px-5 py-3 text-sm font-semibold text-mist-50 hover:bg-ink-800"
        >
          Start browsing
        </Link>
      </div>
    </div>
  );
}
