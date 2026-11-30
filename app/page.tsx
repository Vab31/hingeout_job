import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  GraduationCap,
  Layers,
  Rocket,
  Sparkles,
  Trophy,
  Wrench,
} from "lucide-react";
import { BookingSection } from "@/components/BookingSection";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JobCard } from "@/components/JobCard";
import { LeaderboardPreview } from "@/components/LeaderboardPreview";
import { FadeIn } from "@/components/MotionPrimitives";
import { getLatestJobs } from "@/data/jobs";
import { getCanonicalUrl, SITE_CONFIG } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = getCanonicalUrl("/");
  const title = `${SITE_CONFIG.name} — Weekly Ranked AI Builds & Early-Career Jobs`;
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
          alt: `${SITE_CONFIG.name} — Weekly AI Builds Leaderboard`,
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

const WHATS_COMING = [
  {
    title: "Weekly leaderboard",
    description:
      "Every Monday, the strongest AI projects rise to the top through transparent community upvotes.",
    icon: Trophy,
  },
  {
    title: "Showcase your build",
    description:
      "Publish a clean project page with your demo link, stack notes, and what you learned shipping it.",
    icon: Layers,
  },
  {
    title: "Learn from top builders",
    description:
      "Inspect prompts, architectures, and ship logs from peers turning AI ideas into working software.",
    icon: BookOpen,
  },
  {
    title: "Jobs & opportunities",
    description:
      "Get discovered by teams hiring AI-native students and early-career engineers, with curated roles live now.",
    icon: Briefcase,
  },
];

const AUDIENCES = [
  {
    title: "Students",
    description:
      "Turn weekend AI experiments and class projects into public proof of skill before you graduate.",
    icon: GraduationCap,
  },
  {
    title: "Builders",
    description:
      "Ship fast, gather honest feedback from fellow makers, and test what resonates on a weekly board.",
    icon: Wrench,
  },
  {
    title: "Early-career folks",
    description:
      "Stand out beyond a PDF resume with ranked work and direct links to curated startup openings.",
    icon: Compass,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Sign up for early access",
    description:
      "Share your college, year, and what you want to build or explore in under 30 seconds.",
  },
  {
    step: "02",
    title: "Book a slot with us",
    description:
      "Pick a quick 15-minute intro call so we can hear about your builds and match your interests.",
  },
  {
    step: "03",
    title: "Get invited at launch",
    description:
      "Receive founding cohort access to submit your AI builds on Week 1 and unlock featured placement.",
  },
];

export default function HomePage() {
  const latestJobs = getLatestJobs(3);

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

      {/* 1. Hero Section */}
      <section className="bg-grid-pattern relative overflow-hidden border-b border-slate-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-sky-500/12 blur-3xl"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <FadeIn className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Launching soon</span>
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Discover and showcase the best things built with AI.
            </h1>

            <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
              A weekly ranked board where students ship AI projects, earn
              community upvotes, and stand out for top opportunities.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="#early-access"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
              >
                <span>Get early access</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="#book"
                className="inline-flex min-h-12 items-center rounded-xl border border-slate-700 bg-[#0e131b] px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/40 hover:text-sky-200"
              >
                Book a slot
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-5">
            <LeaderboardPreview />
          </FadeIn>
        </div>
      </section>

      {/* 2. What's coming */}
      <section
        id="about"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <FadeIn>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              What&apos;s coming
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              A home for AI projects that actually ship
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Built so student work doesn&apos;t disappear inside a private repo
              or get buried in noisy feeds.
            </p>
          </div>
        </FadeIn>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHATS_COMING.map((feature, index) => {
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
      </section>

      {/* 3. Who it's for */}
      <section className="border-y border-slate-800/80 bg-[#090c12]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Who it&apos;s for
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Made for the next wave of makers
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
        </div>
      </section>

      {/* 4. How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <FadeIn>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              How it works
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Three steps to join the founding cohort
            </h2>
          </div>
        </FadeIn>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((item, index) => (
            <li key={item.step}>
              <FadeIn delay={0.05 * index} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6">
                  <span className="inline-flex w-fit items-center rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-xs font-bold tracking-wider text-sky-300">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {item.description}
                  </p>
                </article>
              </FadeIn>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Early Access Form */}
      <section
        id="early-access"
        className="scroll-mt-20 border-t border-slate-800/80 bg-[#090c12]"
      >
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="text-center">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
                <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Early access</span>
              </p>
              <h2
                id="early-access-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                Claim your spot before Week 1 opens
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
                Tell us a bit about yourself and what you want to build. After
                signing up, you can book a 15-minute slot directly below.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="mt-10">
            <EarlyAccessForm />
          </FadeIn>
        </div>
      </section>

      {/* 6. Book a slot */}
      <section
        id="book"
        className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <FadeIn>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Book a slot
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                Chat with us for 15 minutes
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Show us an AI build in progress, ask questions, or tell us what
              roles you&apos;re aiming for.
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-8">
          <BookingSection />
        </FadeIn>
      </section>

      {/* 7. Latest jobs */}
      <section className="border-t border-slate-800/80 bg-[#090c12]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Latest jobs
                </p>
                <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                  Curated open roles right now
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

          <ul className="mt-8 grid gap-5 md:grid-cols-3">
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

      {/* 8. FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-4xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <FadeIn>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              FAQ
            </p>
            <h2
              id="faq-heading"
              className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
            >
              Quick answers before you join
            </h2>
          </div>
        </FadeIn>

        <FadeIn delay={0.08} className="mt-10">
          <FaqAccordion />
        </FadeIn>
      </section>
    </>
  );
}
