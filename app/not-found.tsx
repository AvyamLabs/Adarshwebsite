import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-5 py-20">
      <section className="max-w-xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-secondary">404</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary">Page not found</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          The page you’re looking for may have moved or is no longer available.
        </p>
        <Link
          href="/en"
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Return to the home page
        </Link>
      </section>
    </main>
  );
}
