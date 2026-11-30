import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-slate-400 sm:text-base">
        The page or job listing you requested does not exist. Browse active roles
        or head back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/jobs"
          className="inline-flex min-h-11 items-center rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
        >
          Browse jobs
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-700 bg-[#0e131b] px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600"
        >
          Back home
        </Link>
      </div>
    </section>
  );
}
