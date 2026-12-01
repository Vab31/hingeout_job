import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
} from "lucide-react";
import { FadeIn } from "@/components/MotionPrimitives";
import { ShareButtons } from "@/components/ShareButtons";
import {
  formatJobDate,
  getJobBySlug,
  isJobExpired,
  jobs,
} from "@/data/jobs";
import { getCanonicalUrl, SITE_CONFIG } from "@/lib/site";

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return jobs.map((job) => ({
    slug: job.slug,
  }));
}

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    return {
      title: "Job Not Found",
    };
  }

  const canonical = getCanonicalUrl(`/jobs/${job.slug}`);
  const title = `${job.title} at ${job.company}`;
  const description = `${job.workMode} · ${job.type} · ${job.location}. ${job.description}`;
  const ogImageUrl = getCanonicalUrl(`/jobs/${job.slug}/opengraph-image`);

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
      type: "article",
      publishedTime: job.postedAt,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${job.title} at ${job.company}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

function mapEmploymentType(type: string): string {
  switch (type) {
    case "Full-time":
      return "FULL_TIME";
    case "Part-time":
      return "PART_TIME";
    case "Contract":
      return "CONTRACTOR";
    case "Internship":
      return "INTERN";
    default:
      return "OTHER";
  }
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const expired = isJobExpired(job);
  const canonicalUrl = getCanonicalUrl(`/jobs/${job.slug}`);

  const jobPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `${job.description}\n\nRequirements:\n${job.requirements.map((req) => `- ${req}`).join("\n")}`,
    datePosted: job.postedAt,
    ...(job.expiresAt ? { validThrough: `${job.expiresAt}T23:59:59Z` } : {}),
    employmentType: mapEmploymentType(job.type),
    hiringOrganization: {
      "@type": "Organization",
      name: job.company,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
      },
    },
    ...(job.workMode === "Remote" ? { jobLocationType: "TELECOMMUTE" } : {}),
    url: canonicalUrl,
    directApply: false,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: getCanonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Jobs",
        item: getCanonicalUrl("/jobs"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: job.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobPostingJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <li>
            <Link href="/" className="transition-colors hover:text-sky-300">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/jobs" className="transition-colors hover:text-sky-300">
              Jobs
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate font-medium text-slate-200">
            {job.title}
          </li>
        </ol>
      </nav>

      <Link
        href="/jobs"
        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-sky-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all jobs</span>
      </Link>

      {expired ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-amber-200"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-amber-200">
              This job is closed
            </p>
            <p className="mt-0.5 text-xs text-amber-200/80">
              Applications closed on{" "}
              {job.expiresAt ? formatJobDate(job.expiresAt) : "the expiry date"}.
              This listing remains archived for reference—explore{" "}
              <Link href="/jobs" className="underline underline-offset-4">
                active roles
              </Link>{" "}
              for current openings.
            </p>
          </div>
        </div>
      ) : null}

      <FadeIn>
        <header className="mt-6 rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-0.5 text-xs font-medium text-sky-300">
              {job.workMode}
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-3 py-0.5 text-xs font-medium text-slate-300">
              {job.type}
            </span>
            <span className="inline-flex items-center rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-0.5 text-xs font-medium text-indigo-300">
              {job.level}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            {job.title}
          </h1>

          <dl className="mt-5 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <dt className="sr-only">Company</dt>
              <dd className="font-medium text-slate-100">{job.company}</dd>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <dt className="sr-only">Location</dt>
              <dd>{job.location}</dd>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <dt className="text-slate-400">Posted:</dt>
              <dd>
                <time dateTime={job.postedAt}>{formatJobDate(job.postedAt)}</time>
              </dd>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <dt className="text-slate-400">Expires:</dt>
              <dd>
                {job.expiresAt ? (
                  <time dateTime={job.expiresAt}>
                    {formatJobDate(job.expiresAt)}
                  </time>
                ) : (
                  <span>Open until filled</span>
                )}
              </dd>
            </div>

            {job.salary ? (
              <div className="flex items-center gap-2 sm:col-span-2">
                <DollarSign
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                <dt className="text-slate-400">Compensation:</dt>
                <dd className="font-medium text-emerald-300">{job.salary}</dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-6">
            {job.applyLinks && job.applyLinks.length > 0 ? (
              job.applyLinks.map((linkItem, index) => (
                <a
                  key={linkItem.url}
                  href={linkItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors ${
                    expired
                      ? "border border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800"
                      : index === 0
                        ? "bg-sky-400 text-slate-950 hover:bg-sky-300"
                        : "border border-sky-400/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                  }`}
                >
                  <span>
                    {expired ? `${linkItem.label} (closed)` : linkItem.label}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ))
            ) : (
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors ${
                  expired
                    ? "border border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800"
                    : "bg-sky-400 text-slate-950 hover:bg-sky-300"
                }`}
              >
                <span>
                  {expired ? "Apply link (role closed)" : `Apply at ${job.company}`}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Briefcase className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>External application page</span>
            </span>
          </div>
        </header>
      </FadeIn>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <FadeIn delay={0.05} className="space-y-8 lg:col-span-2">
          <section className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight text-slate-100">
              About the role
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {job.description}
            </p>

            <h2 className="mt-8 text-lg font-semibold tracking-tight text-slate-100">
              Requirements
            </h2>
            <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm text-slate-300 sm:text-base">
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </FadeIn>

        <FadeIn delay={0.1} className="space-y-6">
          <aside className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-100">
              Share this role
            </h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Copy a ready-to-post caption or share directly with your network.
            </p>
            <div className="mt-4">
              <ShareButtons
                title={job.title}
                company={job.company}
                url={canonicalUrl}
              />
            </div>
          </aside>

          <aside className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6">
            <h2 className="text-base font-semibold tracking-tight text-slate-100">
              About {SITE_CONFIG.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Static-first tech jobs and upcoming builder products. Browse more
              roles or join the waitlist on the home page.
            </p>
            <Link
              href="/#early-access"
              className="mt-4 inline-flex min-h-10 items-center text-xs font-semibold text-sky-300 transition-colors hover:text-sky-200"
            >
              Get early access →
            </Link>
          </aside>
        </FadeIn>
      </div>
    </article>
  );
}
