import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Briefcase,
  Compass,
  Filter,
  GraduationCap,
  MapPin,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JobCard } from "@/components/JobCard";
import { FadeIn } from "@/components/MotionPrimitives";
import { formatJobDate, getActiveJobs } from "@/data/jobs";
import { getCanonicalUrl, SITE_CONFIG } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = getCanonicalUrl("/");
  const title = `${SITE_CONFIG.name} — Curated Jobs, Internships & Early-Career Roles`;
  const description = SITE_CONFIG.description;
  const ogImage = getCanonicalUrl("/opengraph-image");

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
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.name} — Curated Jobs & Internships`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

const PLATFORM_HIGHLIGHTS = [
  {
    title: "Verified direct links",
    description:
      "Every listing links straight to the official company careers page or application portal with zero spam redirects.",
    icon: ShieldCheck,
  },
  {
    title: "Internships & fresher drives",
    description:
      "Curated off-campus hiring drives, internships, and entry-level openings tailored for 2025/2026 graduates.",
    icon: GraduationCap,
  },
  {
    title: "Fast search & filtering",
    description:
      "Filter open roles in seconds by Remote, Hybrid, or On-site work mode and Full-time or Internship type.",
    icon: Filter,
  },
  {
    title: "Alerts & easy sharing",
    description:
      "Subscribe for role alerts and share openings cleanly with friends or on LinkedIn in one click.",
    icon: Share2,
  },
];

const AUDIENCES = [
  {
    title: "Students & Freshers",
    description:
      "Discover off-campus drives and entry-level engineering, analytics, and IT openings without digging through clutter.",
    icon: GraduationCap,
  },
  {
    title: "Interns & New Grads",
    description:
      "Find internships and graduate programs with clear eligibility criteria, location tags, and direct apply links.",
    icon: Briefcase,
  },
  {
    title: "Early-career professionals",
    description:
      "Explore full-time roles across fast-moving teams and global technology leaders—all kept up to date.",
    icon: Compass,
  },
];

export default function HomePage() {
  const featuredHeroJobs = getActiveJobs(3);
  const latestOpenJobs = getActiveJobs(6);

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: getCanonicalUrl("/images/hingeout-logo.svg"),
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.contactEmail,
    sameAs: [
      SITE_CONFIG.socials.x,
      SITE_CONFIG.socials.github,
      SITE_CONFIG.socials.linkedin,
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Hero Section — Job Discovery First */}
      <section className="bg-grid-pattern relative overflow-hidden border-b border-slate-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-sky-500/12 blur-3xl"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-22 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <FadeIn className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verified Jobs &amp; Internships</span>
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Discover verified jobs, internships, and off-campus drives.
            </h1>

            <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
              Direct engineering, analytics, and early-career openings from top
              companies—organized cleanly so you can apply faster.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/jobs"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
              >
                <span>Browse all jobs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="#early-access"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-700 bg-[#0e131b] px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/40 hover:text-sky-200"
              >
                <Bell className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>Get job alerts</span>
              </Link>
            </div>
          </FadeIn>

          {/* Featured Live Roles Card */}
          <FadeIn delay={0.08} className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800/90 bg-[#0e131b]/95 p-4 shadow-[0_0_60px_-15px_rgba(56,189,248,0.2)] sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span className="text-xs font-semibold tracking-wide text-slate-200">
                    Active Openings
                  </span>
                </div>
                <Link
                  href="/jobs"
                  className="text-xs font-medium text-sky-300 transition-colors hover:text-sky-200"
                >
                  View all →
                </Link>
              </div>

              <ul
                className="mt-3.5 space-y-2.5"
                aria-label="Latest active job openings"
              >
                {featuredHeroJobs.map((job) => (
                  <li key={job.slug}>
                    <Link
                      href={`/jobs/${job.slug}`}
                      className="block rounded-xl border border-slate-800/90 bg-[#07090d]/90 p-3.5 transition-colors hover:border-sky-400/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {job.title}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-sky-300">
                            {job.company}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                          {job.type}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-500" aria-hidden="true" />
                          <span>{job.location}</span>
                        </span>
                        <time dateTime={job.postedAt}>
                          {formatJobDate(job.postedAt)}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 2. Latest Opportunities (Prioritized right below Hero) */}
      <section
        id="latest-jobs"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <FadeIn>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Latest opportunities
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Open jobs &amp; internships right now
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

        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {latestOpenJobs.map((job, index) => (
            <li key={job.slug}>
              <FadeIn delay={0.04 * index} className="h-full">
                <JobCard job={job} />
              </FadeIn>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. About Hingeout — Job Discovery & Distribution */}
      <section
        id="about"
        className="scroll-mt-20 border-y border-slate-800/80 bg-[#090c12]"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Why Hingeout
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Built for fast, clutter-free job discovery
              </h2>
              <p className="mt-3 text-sm text-slate-400 sm:text-base">
                Every listing is structured with clear eligibility, location,
                and direct company application links—no noisy middlemen.
              </p>
            </div>
          </FadeIn>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_HIGHLIGHTS.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <li key={feature.title}>
                  <FadeIn delay={0.05 * index} className="h-full">
                    <article className="flex h-full flex-col rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 transition-colors hover:border-sky-400/35">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-100">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-400">
                        {feature.description}
                      </p>
                    </article>
                  </FadeIn>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 4. Who it's for */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Who it&apos;s for
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Curated for students &amp; early-career talent
            </h2>
          </div>
        </FadeIn>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.title}>
                <FadeIn delay={0.05 * index} className="h-full">
                  <article className="flex h-full flex-col rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-slate-100">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm text-slate-400">
                      {item.description}
                    </p>
                  </article>
                </FadeIn>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5. Job Alerts Form (Retention) */}
      <section
        id="early-access"
        className="scroll-mt-20 border-t border-slate-800/80 bg-[#090c12]"
      >
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="text-center">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Job alerts</span>
              </p>
              <h2
                id="early-access-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                Get notified when new jobs &amp; internships drop
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
                Share your graduation year and role preferences—we&apos;ll send
                relevant off-campus drives and openings straight to your inbox.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="mt-10">
            <EarlyAccessForm />
          </FadeIn>
        </div>
      </section>

      {/* 6. FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-20 border-t border-slate-800/80"
      >
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                FAQ
              </p>
              <h2
                id="faq-heading"
                className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                Frequently asked questions
              </h2>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="mt-10">
            <FaqAccordion />
          </FadeIn>
        </div>
      </section>
    </>
  );
}
