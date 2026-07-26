import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { APP_REGION } from "@webypixels/shared";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSession } from "@/lib/auth";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Webypixels — Local services in Swat",
  description:
    `Book trusted pros in ${APP_REGION} through Webypixels for protected jobs, or contact them directly. You choose the bridge.`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="en-PK">
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        <div className="relative min-h-screen overflow-x-hidden bg-mist-fade">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40 [background-size:48px_48px] bg-hero-grid"
          />
          <SiteHeader user={session} />
          <main className="relative z-10">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
