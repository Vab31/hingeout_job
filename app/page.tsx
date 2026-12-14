import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  MessageCircle,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CategoryCard } from "@/components/CategoryCard";
import { CompanyCard } from "@/components/CompanyCard";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { JobCard } from "@/components/JobCard";
import { NewsletterSignupCard } from "@/components/NewsletterSignupCard";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { getActiveJobs, getSortedJobs, isJobExpired } from "@/data/jobs";
import {
  JOB_CATEGORIES,
  getJobCategory,
  type JobCategory,
} from "@/lib/jobs-meta";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "HingeOut — Discover Jobs, Internships & Career Opportunities",
  },
  description:
    "Explore verified jobs, internships, and career resources from top engineering and enterprise companies hiring now.",
  alternates: {
    canonical: getCanonicalUrl("/"),
  },
  openGraph: {
    title: "HingeOut — Discover Jobs, Internships & Career Opportunities",
    description:
      "Explore verified jobs, internships, and career resources from top engineering and enterprise companies hiring now.",
    url: getCanonicalUrl("/"),
    type: "website",
  },
};

const CATEGORY_ICONS: Record<JobCategory, typeof Code2> = {
  "Software Engineering": Code2,
  "Embedded & Systems": Cpu,
  "Consulting & Finance": Briefcase,
  "Cloud & IT": Server,
  "Data & AI": BarChart3,
  "Product & Design": Layers,
};

const CAREER_RESOURCE_PREVIEWS = [
  {
    href: "/resources#resume-checklist",
    tag: "Resume",
    title: "Engineering & Fresher Resume Checklist",
    description:
      "Highlight impact metrics, clean single-column structure, and ATS-ready technical skills.",
  },
  {
    href: "/resources#internship-playbook",
    tag: "Internships",
    title: "Fresher & Internship Application Playbook",
    description:
      "Apply early with targeted coursework projects, testing fundamentals, and clear outcomes.",
  },
  {
    href: "/resources#interview-prep",
    tag: "Interviews",
    title: "Technical & Behavioral Interview Framework",
    description:
      "Break down coding rounds, engineering diagnostics, and structured STAR discussions.",
  },
];

export default function HomePage() {
  const allJobs = getSortedJobs();
  const activeJobs = getActiveJobs();
  const latestOpportunities = (activeJobs.length > 0 ? activeJobs : allJobs).slice(
    0,
    6,
  );
  const internships = (
    activeJobs.filter((job) => job.type === "Internship").length > 0
      ? activeJobs.filter((job) => job.type === "Internship")
      : allJobs.filter((job) => job.type === "Internship")
  ).slice(0, 3);

  const uniqueLocations = Array.from(
    new Set(allJobs.map((job) => job.location)),
  ).sort((a, b) => a.localeCompare(b));

  // Aggregate Featured Companies cleanly prioritizing active roles
  const companyMap = new Map<
    string,
    {
      company: string;
      activeRoleCount: number;
      totalRoleCount: number;
      locations: Set<string>;
    }
  >();

  for (const job of allJobs) {
    const existing = companyMap.get(job.company) ?? {
      company: job.company,
      activeRoleCount: 0,
      totalRoleCount: 0,
      locations: new Set<string>(),
    };
    existing.totalRoleCount += 1;
    if (!isJobExpired(job)) {
      existing.activeRoleCount += 1;
    }
    existing.locations.add(job.location);
    companyMap.set(job.company, existing);
  }

  const featuredCompanies = Array.from(companyMap.values())
    .sort(
      (a, b) =>
        b.activeRoleCount - a.activeRoleCount ||
        b.totalRoleCount - a.totalRoleCount ||
        a.company.localeCompare(b.company),
    )
    .slice(0, 6);

  // Count roles per category dynamically
  const categoryCounts = new Map<JobCategory, number>();
  for (const job of allJobs) {
    const cat = getJobCategory(job);
    categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
  }

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/images/hingeout-logo.svg`,
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.contactEmail,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white">
        <div
          aria-hidden="true"
          className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-indigo-50/70 to-transparent"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="primary" className="mb-5 px-3 py-1">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              {activeJobs.length > 0
                ? `${activeJobs.length} verified roles open now`
                : "Curated jobs & internships"}
            </Badge>

            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.12]">
              Discover opportunities. Build your career.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Explore jobs, internships and career opportunities from companies
              that are hiring.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <HeroSearchBar locations={uniqueLocations} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/jobs"
              className={buttonStyles({ variant: "primary", size: "lg" })}
            >
              Explore Opportunities
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/#job-alerts"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Get Job Updates
            </Link>
            <a
              href={SITE_CONFIG.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "softSuccess", size: "lg" })}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span>WhatsApp Channel</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#475569] sm:text-sm">
            <li className="inline-flex items-center gap-1.5">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#16A34A]" />
              Direct company career portal links
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
              Clean role specs &amp; clear eligibility
            </li>
            <li className="inline-flex items-center gap-1.5">
              <GraduationCap aria-hidden="true" className="h-4 w-4 text-[#2563EB]" />
              Built for freshers, interns &amp; engineers
            </li>
          </ul>
        </div>
      </section>

      {/* 1. LATEST OPPORTUNITIES */}
      <section className="bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                Open Roles
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Latest Opportunities
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] sm:text-base">
                Fresh software engineering, diagnostics, and consulting openings
                ready for direct application.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#4338CA]"
            >
              View all opportunities
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestOpportunities.map((job, idx) => (
              <JobCard key={job.slug} job={job} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED COMPANIES */}
      <section className="border-y border-[#E2E8F0] bg-[#F1F5F9]/75 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
                Employers
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Featured Companies
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] sm:text-base">
                Explore organizations actively hiring across engineering,
                testing, and advisory teams.
              </p>
            </div>
            <Link
              href="/companies"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#4338CA]"
            >
              Browse by company
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCompanies.map((item) => (
              <CompanyCard
                key={item.company}
                company={item.company}
                activeRoleCount={item.activeRoleCount}
                totalRoleCount={item.totalRoleCount}
                locations={Array.from(item.locations)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. POPULAR JOB CATEGORIES */}
      <section className="bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Disciplines
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Popular Job Categories
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] sm:text-base">
              Jump directly into roles matched to your technical domain or career
              track.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {JOB_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.name];
              return (
                <CategoryCard
                  key={category.name}
                  name={category.name}
                  description={category.description}
                  count={categoryCounts.get(category.name) ?? 0}
                  accentClass={category.accentClass}
                  icon={<Icon className="h-5 w-5" />}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. LATEST INTERNSHIPS */}
      <section className="border-y border-[#E2E8F0] bg-[#F1F5F9]/75 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                Students &amp; Freshers
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Latest Internships
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] sm:text-base">
                Early-career programs and technical internships to launch your
                industry experience.
              </p>
            </div>
            <Link
              href="/jobs?type=Internship"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#4338CA]"
            >
              Explore internships
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {internships.map((job, idx) => (
              <JobCard key={job.slug} job={job} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. CAREER RESOURCES & ABOUT */}
      <section id="about" className="bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                Preparation &amp; Guides
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Career Resources
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#475569] sm:text-base">
                Practical checklists built around direct hiring workflows — helping
                students and engineers move from discovery to confident
                applications.
              </p>
            </div>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#4338CA]"
            >
              View all resources
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {CAREER_RESOURCE_PREVIEWS.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
              >
                <div>
                  <Badge variant="neutral">{guide.tag}</Badge>
                  <h3 className="mt-3.5 text-lg font-semibold text-[#0F172A] transition group-hover:text-[#4F46E5]">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {guide.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] transition group-hover:translate-x-0.5">
                  Read checklist
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Compact About Strip */}
          <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                  Why HingeOut
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#0F172A]">
                  Transparent, noise-free career discovery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Every job listing highlights real requirements, skills, and the
                  verified company application URL.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                  <Compass aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Fast discovery &amp; bookmarking
                  </p>
                  <p className="mt-1 text-sm text-[#475569]">
                    Filter by location, experience level, category, and save
                    shortlisted roles locally without forced sign-ups.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Direct employer links
                  </p>
                  <p className="mt-1 text-sm text-[#475569]">
                    Click Apply to land directly on official company hiring portals
                    such as Microsoft, Rolls-Royce, EY, and HPE.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. JOB UPDATES CTA & FAQ */}
      <section
        id="job-alerts"
        className="border-t border-[#E2E8F0] bg-[#F1F5F9]/80 py-14 sm:py-18"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                Stay Updated
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Never miss a verified job or internship drop
              </h2>
              <p className="mt-2 mb-6 text-sm leading-relaxed text-[#475569] sm:text-base">
                Pick your field (Tech, Finance, or Non-Tech) for email job alerts
                or join our WhatsApp Channel for instant updates.
              </p>
              <NewsletterSignupCard />
            </div>

            <div id="faq" className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                Common Questions
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
                Frequently asked questions
              </h2>
              <p className="mt-2 mb-6 text-sm leading-relaxed text-[#475569]">
                Everything you need to know about applying through HingeOut.
              </p>
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
