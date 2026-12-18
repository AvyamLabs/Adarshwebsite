"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-5 py-20">
      <section className="max-w-xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Something went wrong</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          We couldn’t load this page. Please try again or return to the home page.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Try again
          </button>
          <Link
            href="/en"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Home
          </Link>
        </div>
      </section>
    </main>
  );
}
