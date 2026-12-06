import { Briefcase } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsExplorer } from "@/components/JobsExplorer";
import { Badge } from "@/components/ui/Badge";
import { JobCardSkeleton } from "@/components/ui/Skeleton";
import { getActiveJobs, getSortedJobs } from "@/data/jobs";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Explore Jobs & Internships",
  description:
    "Browse curated software engineering jobs, internships, and early-career opportunities at top technology and enterprise companies.",
  alternates: {
    canonical: getCanonicalUrl("/jobs"),
  },
  openGraph: {
    title: "Explore Jobs & Internships | HingeOut",
    description:
      "Browse curated software engineering jobs, internships, and early-career opportunities at top technology and enterprise companies.",
    url: getCanonicalUrl("/jobs"),
    type: "website",
  },
};

function JobsExplorerSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <JobCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export default function JobsPage() {
  const allJobs = getSortedJobs();
  const activeCount = getActiveJobs().length;

  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="primary" className="mb-3">
              <Briefcase aria-hidden="true" className="h-3.5 w-3.5" />
              {activeCount} active openings • {allJobs.length} total listings
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Explore Career Opportunities
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Verified jobs, internships, and early-career roles on{" "}
              {SITE_CONFIG.name}. Filter cleanly and apply directly on company
              portals.
            </p>
          </div>
        </header>

        <Suspense fallback={<JobsExplorerSkeleton />}>
          <JobsExplorer initialJobs={allJobs} />
        </Suspense>
      </div>
    </div>
  );
}
