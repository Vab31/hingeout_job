import { ArrowLeft, Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CompanyCard } from "@/components/CompanyCard";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { getSortedJobs, isJobExpired } from "@/data/jobs";
import { getAllCompaniesSummary } from "@/lib/jobs-meta";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Companies Hiring",
  description:
    "Explore featured employers and engineering organizations hiring through HingeOut, including active roles and hiring locations.",
  alternates: {
    canonical: getCanonicalUrl("/companies"),
  },
  openGraph: {
    title: `Companies Hiring | ${SITE_CONFIG.name}`,
    description:
      "Explore featured employers and engineering organizations hiring through HingeOut.",
    url: getCanonicalUrl("/companies"),
    type: "website",
  },
};

export default function CompaniesIndexPage() {
  const companies = getAllCompaniesSummary(getSortedJobs(), isJobExpired);

  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#475569] transition hover:text-[#4F46E5]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Back to home</span>
        </Link>

        <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="primary" className="mb-3">
              <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
              {companies.length} hiring organizations
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Featured Companies
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Browse company hubs to see open roles, internships, hiring cities,
              and direct career portal links.
            </p>
          </div>

          <Link
            href="/jobs"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            Explore all roles
          </Link>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <CompanyCard
              key={company.slug}
              company={company.company}
              activeRoleCount={company.activeJobs.length}
              totalRoleCount={company.allJobs.length}
              locations={company.locations}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
