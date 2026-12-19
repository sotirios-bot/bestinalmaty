import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Safety net for URLs outside every city tree (normally unreachable thanks to proxy.ts). */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-yellow p-6 font-sans text-navy">
        <main className="text-center">
          <h1 className="text-4xl">Page not found</h1>
          <p className="mt-3">
            <Link className="font-bold underline" href="/">Go to the homepage</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
