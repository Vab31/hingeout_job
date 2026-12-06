import { ArrowLeft, Briefcase, Layers } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobCard } from "@/components/JobCard";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSortedJobs, isJobExpired } from "@/data/jobs";
import {
  JOB_CATEGORIES,
  getCategoryBySlug,
  getCategorySlug,
  getJobCategory,
} from "@/lib/jobs-meta";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return JOB_CATEGORIES.map((category) => ({
    slug: getCategorySlug(category.name),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };

  const canonicalUrl = getCanonicalUrl(`/categories/${slug}`);
  const title = `${category.name} Jobs & Internships`;

  return {
    title,
    description: `${category.description} Browse verified openings on ${SITE_CONFIG.name}.`,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description: category.description,
      url: canonicalUrl,
      type: "website",
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const matchingJobs = getSortedJobs().filter(
    (job) => getJobCategory(job) === category.name,
  );
  const activeCount = matchingJobs.filter((job) => !isJobExpired(job)).length;

  return (
    <div className="bg-[#F8FAFC] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/jobs"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#475569] transition hover:text-[#4F46E5]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Explore all opportunities</span>
        </Link>

        <header className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="primary" className="mb-3">
                <Layers aria-hidden="true" className="h-3.5 w-3.5" />
                {activeCount} active • {matchingJobs.length} total
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                {category.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
                {category.description}
              </p>
            </div>

            <Link
              href={`/jobs?category=${encodeURIComponent(category.name)}`}
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              <Briefcase aria-hidden="true" className="h-4 w-4" />
              Filter in Jobs Explorer
            </Link>
          </div>
        </header>

        <div className="mt-8">
          {matchingJobs.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matchingJobs.map((job, idx) => (
                <JobCard key={job.slug} job={job} index={idx} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={`No ${category.name} roles posted yet`}
              description="Check other engineering and internship openings or subscribe to job alerts for updates in this category."
              action={
                <Link
                  href="/jobs"
                  className={buttonStyles({ variant: "primary", size: "md" })}
                >
                  Browse all open roles
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
