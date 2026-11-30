import type { Metadata } from "next";
import { JobsExplorer } from "@/components/JobsExplorer";
import { FadeIn } from "@/components/MotionPrimitives";
import { getSortedJobs } from "@/data/jobs";
import { getCanonicalUrl, SITE_CONFIG } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = getCanonicalUrl("/jobs");
  const title = "Browse Curated Tech Jobs";
  const description =
    "Filter remote, hybrid, and on-site engineering, design, and growth roles curated on Hingeout.";

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      url: canonical,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
    },
  };
}

export default function JobsPage() {
  const allJobs = getSortedJobs();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <FadeIn>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Job board
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Open roles
          </h1>
          <p className="mt-3 text-base text-slate-400">
            Browse all curated roles below. Search by title, company, or stack,
            and filter instantly by work mode or employment type.
          </p>
        </div>
      </FadeIn>

      <div className="mt-8">
        <JobsExplorer initialJobs={allJobs} />
      </div>
    </section>
  );
}
