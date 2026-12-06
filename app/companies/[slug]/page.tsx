import { ArrowLeft, Briefcase, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobCard } from "@/components/JobCard";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import { getSortedJobs, isJobExpired } from "@/data/jobs";
import {
  getAllCompaniesSummary,
  getCompanyMeta,
  getCompanySummaryBySlug,
} from "@/lib/jobs-meta";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCompaniesSummary(getSortedJobs(), isJobExpired).map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const summary = getCompanySummaryBySlug(getSortedJobs(), slug, isJobExpired);
  if (!summary) {
    return { title: "Company not found" };
  }

  const canonicalUrl = getCanonicalUrl(`/companies/${summary.slug}`);
  const title = `${summary.company} Jobs & Internships`;
  const description = `Browse ${summary.activeJobs.length} open and ${summary.allJobs.length} total roles at ${summary.company} on ${SITE_CONFIG.name}.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonicalUrl,
      type: "website",
    },
  };
}

export default async function CompanyRolesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const summary = getCompanySummaryBySlug(getSortedJobs(), slug, isJobExpired);
  if (!summary) notFound();

  const meta = getCompanyMeta(summary.company);
  const canonicalUrl = getCanonicalUrl(`/companies/${summary.slug}`);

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
        name: "Companies",
        item: getCanonicalUrl("/companies"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: summary.company,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <div className="bg-[#F8FAFC] py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
            <li>
              <Link href="/" className="transition hover:text-[#4F46E5]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/companies" className="transition hover:text-[#4F46E5]">
                Companies
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-[#475569]">
              {summary.company}
            </li>
          </ol>
        </nav>

        <Link
          href="/companies"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#475569] transition hover:text-[#4F46E5]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>All companies</span>
        </Link>

        {/* Company Header */}
        <header className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <CompanyAvatar company={summary.company} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={summary.activeJobs.length > 0 ? "success" : "neutral"}
                  >
                    {summary.activeJobs.length} open{" "}
                    {summary.activeJobs.length === 1 ? "role" : "roles"}
                  </Badge>
                  {summary.closedJobs.length > 0 ? (
                    <Badge variant="neutral">
                      {summary.closedJobs.length} archived
                    </Badge>
                  ) : null}
                </div>

                <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {summary.company}
                </h1>
                <p className="mt-1 text-sm text-[#475569] sm:text-base">
                  {meta.tagline}
                </p>

                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#475569]">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#94A3B8]" />
                  <span>Hiring locations: {summary.locations.join(" • ")}</span>
                </p>
              </div>
            </div>

            <Link
              href={`/jobs?q=${encodeURIComponent(summary.company)}`}
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              <Briefcase aria-hidden="true" className="h-4 w-4" />
              Filter in Jobs Explorer
            </Link>
          </div>
        </header>

        {/* Active Roles */}
        {summary.activeJobs.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
              Open opportunities at {summary.company}
            </h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {summary.activeJobs.map((job, idx) => (
                <JobCard key={job.slug} job={job} index={idx} />
              ))}
            </div>
          </section>
        ) : null}

        {/* Archived / Closed Roles */}
        {summary.closedJobs.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold tracking-tight text-[#0F172A]">
              Previous / archived roles
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Kept for role expectations and preparation reference.
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {summary.closedJobs.map((job, idx) => (
                <JobCard key={job.slug} job={job} index={idx} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
