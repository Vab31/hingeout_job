import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobCard } from "@/components/JobCard";
import { JobNewsletterPrompt } from "@/components/JobNewsletterPrompt";
import { JobPageTracker } from "@/components/JobPageTracker";
import { SaveJobButton } from "@/components/SaveJobButton";
import { ShareButtons } from "@/components/ShareButtons";
import { TrackedApplyLink } from "@/components/TrackedApplyLink";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import {
  formatJobDate,
  getJobBySlug,
  getSortedJobs,
  isJobExpired,
} from "@/data/jobs";
import {
  getCompanyMeta,
  getCompanySlug,
  getJobCategory,
  getJobSkills,
} from "@/lib/jobs-meta";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSortedJobs().map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) {
    return {
      title: "Opportunity not found",
    };
  }

  const canonicalUrl = getCanonicalUrl(`/jobs/${job.slug}`);
  const title = `${job.title} at ${job.company}`;
  const description = `${job.type} • ${job.workMode} • ${job.location}. ${job.description.slice(0, 145)}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonicalUrl,
      type: "article",
    },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();

  const expired = isJobExpired(job);
  const canonicalUrl = getCanonicalUrl(`/jobs/${job.slug}`);
  const category = getJobCategory(job);
  const skills = getJobSkills(job, 6);
  const companyMeta = getCompanyMeta(job.company);

  const similarJobs = getSortedJobs()
    .filter((candidate) => candidate.slug !== job.slug && !isJobExpired(candidate))
    .sort((a, b) => {
      const aMatch =
        getJobCategory(a) === category || a.company === job.company ? 1 : 0;
      const bMatch =
        getJobCategory(b) === category || b.company === job.company ? 1 : 0;
      return bMatch - aMatch || b.postedAt.localeCompare(a.postedAt);
    })
    .slice(0, 3);

  const employmentTypeMap = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    Contract: "CONTRACTOR",
    Internship: "INTERN",
  } as const;

  const jobPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `${job.description}\n\nRequirements:\n- ${job.requirements.join("\n- ")}`,
    datePosted: job.postedAt,
    ...(job.expiresAt ? { validThrough: job.expiresAt } : {}),
    employmentType: employmentTypeMap[job.type],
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
    <div className="bg-[#F8FAFC] py-8 sm:py-12">
      <JobPageTracker slug={job.slug} />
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

      <article className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Back */}
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
            <li>
              <Link href="/" className="transition hover:text-[#4F46E5]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/jobs" className="transition hover:text-[#4F46E5]">
                Jobs
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate font-medium text-[#475569]">
              {job.title}
            </li>
          </ol>
        </nav>

        <Link
          href="/jobs"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#475569] transition hover:text-[#4F46E5]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Back to all opportunities</span>
        </Link>

        {expired ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
            />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">
                This opportunity is closed
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                Applications closed on{" "}
                {job.expiresAt ? formatJobDate(job.expiresAt) : "the expiry date"}.
                This page stays archived for reference — explore{" "}
                <Link
                  href="/jobs"
                  className="font-semibold text-[#4F46E5] underline underline-offset-4"
                >
                  active roles
                </Link>{" "}
                for open positions.
              </p>
            </div>
          </div>
        ) : null}

        {/* Hero Summary Header Card */}
        <header className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <CompanyAvatar company={job.company} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={expired ? "danger" : "success"}>
                    {expired ? "Closed" : "Accepting applications"}
                  </Badge>
                  <Badge
                    variant={job.type === "Internship" ? "secondary" : "primary"}
                  >
                    {job.type}
                  </Badge>
                  <Badge variant="neutral">{job.workMode}</Badge>
                  <Badge variant="neutral">{category}</Badge>
                </div>

                <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {job.title}
                </h1>
                <p className="mt-1 text-base font-medium text-[#475569]">
                  {job.company}
                </p>
              </div>
            </div>
          </div>

          {/* Metadata Strip */}
          <dl className="mt-6 grid gap-3 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] p-4 text-sm text-[#475569] sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <div>
                <dt className="text-xs text-[#94A3B8]">Location</dt>
                <dd className="font-medium text-[#0F172A]">{job.location}</dd>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Briefcase
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#94A3B8]"
              />
              <div>
                <dt className="text-xs text-[#94A3B8]">Experience</dt>
                <dd className="font-medium text-[#0F172A]">{job.level}</dd>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Calendar
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#94A3B8]"
              />
              <div>
                <dt className="text-xs text-[#94A3B8]">Posted date</dt>
                <dd className="font-medium text-[#0F172A]">
                  <time dateTime={job.postedAt}>{formatJobDate(job.postedAt)}</time>
                </dd>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {job.salary ? (
                <>
                  <IndianRupee
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#16A34A]"
                  />
                  <div>
                    <dt className="text-xs text-[#94A3B8]">Compensation</dt>
                    <dd className="font-semibold text-[#16A34A]">{job.salary}</dd>
                  </div>
                </>
              ) : (
                <>
                  <Clock
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#94A3B8]"
                  />
                  <div>
                    <dt className="text-xs text-[#94A3B8]">Status</dt>
                    <dd className="font-medium text-[#0F172A]">
                      {job.expiresAt
                        ? `Closes ${formatJobDate(job.expiresAt)}`
                        : "Open until filled"}
                    </dd>
                  </div>
                </>
              )}
            </div>
          </dl>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#F1F5F9] pt-6">
            {job.applyLinks && job.applyLinks.length > 0 ? (
              job.applyLinks.map((linkItem, idx) => (
                <TrackedApplyLink
                  key={linkItem.url}
                  slug={job.slug}
                  href={linkItem.url}
                  label={linkItem.label}
                  className={buttonStyles({
                    variant: expired
                      ? "outline"
                      : idx === 0
                        ? "primary"
                        : "secondary",
                    size: "lg",
                  })}
                >
                  <span>
                    {expired ? `${linkItem.label} (closed)` : linkItem.label}
                  </span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </TrackedApplyLink>
              ))
            ) : (
              <TrackedApplyLink
                slug={job.slug}
                href={job.applyUrl}
                label={`Apply at ${job.company}`}
                className={buttonStyles({
                  variant: expired ? "outline" : "primary",
                  size: "lg",
                })}
              >
                <span>
                  {expired
                    ? "Official listing (closed)"
                    : `Apply on ${job.company}`}
                </span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </TrackedApplyLink>
            )}

            <SaveJobButton
              slug={job.slug}
              title={job.title}
              company={job.company}
              size="lg"
            />

            <span className="inline-flex items-center gap-1.5 text-xs text-[#475569] sm:ml-auto">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#16A34A]" />
              Redirects directly to the official hiring portal
            </span>
          </div>
        </header>

        {/* 2-Column Job Content + Action Sidebar */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-start">
          <div className="space-y-6 lg:col-span-2">
            {/* Description */}
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Job description
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                {job.description}
              </p>

              <h2 className="mt-8 text-lg font-semibold text-[#0F172A]">
                Responsibilities &amp; required qualifications
              </h2>
              <ul className="mt-4 space-y-3">
                {job.requirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#475569] sm:text-base"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0 text-[#4F46E5]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Skills */}
              {skills.length > 0 ? (
                <div className="mt-8 border-t border-[#F1F5F9] pt-6">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
                    Key skills &amp; focus areas
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F172A]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <CompanyAvatar company={job.company} size="md" />
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    {job.company}
                  </h2>
                  <p className="text-xs text-[#475569]">{companyMeta.tagline}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#F1F5F9] pt-4 text-xs text-[#475569]">
                <p className="flex items-center justify-between">
                  <span>Work arrangement</span>
                  <span className="font-semibold text-[#0F172A]">{job.workMode}</span>
                </p>
                <p className="flex items-center justify-between">
                  <span>Role type</span>
                  <span className="font-semibold text-[#0F172A]">{job.type}</span>
                </p>
                <p className="flex items-center justify-between">
                  <span>Experience level</span>
                  <span className="font-semibold text-[#0F172A]">{job.level}</span>
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                {!expired ? (
                  <TrackedApplyLink
                    slug={job.slug}
                    href={job.applyLinks?.[0]?.url ?? job.applyUrl}
                    label={`Sidebar Apply — ${job.title}`}
                    className={buttonStyles({
                      variant: "primary",
                      size: "md",
                      fullWidth: true,
                    })}
                  >
                    <span>Apply directly</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </TrackedApplyLink>
                ) : null}

                <SaveJobButton
                  slug={job.slug}
                  title={job.title}
                  company={job.company}
                  size="md"
                  fullWidth
                />
              </div>

              <Link
                href={`/companies/${getCompanySlug(job.company)}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
                See all roles at {job.company}
              </Link>
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Share this role
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Copy a ready-to-share caption or post this opportunity on LinkedIn.
              </p>
              <div className="mt-4">
                <ShareButtons
                  slug={job.slug}
                  title={job.title}
                  company={job.company}
                  url={canonicalUrl}
                />
              </div>
            </section>

            <JobNewsletterPrompt
              key={job.slug}
              jobSlug={job.slug}
              jobTitle={job.title}
              company={job.company}
              category={category}
            />
          </aside>
        </div>

        {/* Similar Opportunities */}
        {similarJobs.length > 0 ? (
          <section className="mt-14 border-t border-[#E2E8F0] pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                  Keep Exploring
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
                  Similar opportunities
                </h2>
              </div>
              <Link
                href="/jobs"
                className="text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                Explore all jobs
              </Link>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {similarJobs.map((similar, idx) => (
                <JobCard key={similar.slug} job={similar} index={idx} />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
