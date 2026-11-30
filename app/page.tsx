import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ComingSoonCard } from "@/components/ComingSoonCard";
import { JobCard } from "@/components/JobCard";
import { FadeIn } from "@/components/MotionPrimitives";
import { WaitlistForm } from "@/components/WaitlistForm";
import { getLatestJobs } from "@/data/jobs";
import { upcomingProducts } from "@/data/products";
import { getCanonicalUrl, SITE_CONFIG } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = getCanonicalUrl("/");
  const title = `${SITE_CONFIG.name} — Curated Tech Jobs & Builder Products`;
  const description = SITE_CONFIG.description;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function HomePage() {
  const latestJobs = getLatestJobs(4);

  return (
    <>
      {/* Hero Section */}
      <section className="bg-grid-pattern relative overflow-hidden border-b border-slate-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <FadeIn className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phase 1 · Curated roles & upcoming tools</span>
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Find high-craft roles and tools built for modern teams.
            </h1>

            <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              Direct engineering, design, and growth openings—paired with focused
              products launching soon on Hingeout.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/jobs"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
              >
                <span>Browse jobs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#waitlist"
                className="inline-flex min-h-12 items-center rounded-xl border border-slate-700 bg-[#0e131b] px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-slate-600 hover:bg-slate-800/80"
              >
                Join the waitlist
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.1} className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e131b] p-2 shadow-2xl shadow-sky-950/20">
              <Image
                src="/images/hero-workspace.svg"
                alt="Preview of Hingeout curated job cards and upcoming product radar"
                width={640}
                height={420}
                priority
                className="h-auto w-full rounded-xl"
              />
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Products Section */}
      <section
        id="products"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <FadeIn>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Products
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
                Built for candidates and hiring teams
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Three lightweight utilities are currently in development. Join the
              waitlist below for early invites.
            </p>
          </div>
        </FadeIn>

        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {upcomingProducts.map((product, index) => (
            <li key={product.id}>
              <FadeIn delay={0.05 * index} className="h-full">
                <ComingSoonCard product={product} />
              </FadeIn>
            </li>
          ))}
        </ul>

        <FadeIn delay={0.12} className="mt-8">
          <div id="waitlist" className="scroll-mt-24">
            <WaitlistForm />
          </div>
        </FadeIn>
      </section>

      {/* Latest Jobs Section */}
      <section className="border-t border-slate-800/80 bg-[#090c12]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Latest jobs
                </p>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
                  Newest open positions
                </h2>
              </div>

              <Link
                href="/jobs"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0e131b] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-300"
              >
                <span>View all jobs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </FadeIn>

          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {latestJobs.map((job, index) => (
              <li key={job.slug}>
                <FadeIn delay={0.05 * index} className="h-full">
                  <JobCard job={job} />
                </FadeIn>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
