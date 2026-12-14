import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  Layers,
  Target,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Career Resources & Application Guides",
  description:
    "Practical guides on resumes, fresher internships, engineering applications, and interview preparation from HingeOut.",
  alternates: {
    canonical: getCanonicalUrl("/resources"),
  },
  openGraph: {
    title: "Career Resources & Application Guides | HingeOut",
    description:
      "Practical guides on resumes, fresher internships, engineering applications, and interview preparation from HingeOut.",
    url: getCanonicalUrl("/resources"),
  },
};

const RESOURCE_GUIDES = [
  {
    id: "resume-checklist",
    tag: "Resume & ATS",
    icon: FileCheck2,
    title: "Engineering & Fresher Resume Checklist",
    summary:
      "Structure your one-page resume so recruiters and applicant tracking systems immediately spot impact, stack depth, and academic alignment.",
    checklist: [
      "Lead with measurable outcomes (latency reduced, test coverage added, throughput improved) instead of tool lists alone.",
      "Match skills to the official job description using exact domain terms (e.g., Python, C++, CAN diagnostics, distributed systems).",
      "Keep formatting single-column with crisp typography so ATS parsers extract every bullet cleanly.",
    ],
  },
  {
    id: "internship-playbook",
    tag: "Internships",
    icon: Compass,
    title: "Fresher & Internship Application Playbook",
    summary:
      "Stand out in early-career hiring pipelines at engineering leaders by applying early with focused project proof.",
    checklist: [
      "Apply directly through the official company portal soon after openings go live to avoid cutoff batching.",
      "Highlight 2-3 technical or academic projects with architecture notes, trade-offs, and test validation.",
      "Prepare short explanations of fundamentals covered in coursework: OS, networks, OOP, debugging, and core systems.",
    ],
  },
  {
    id: "interview-prep",
    tag: "Interviews",
    icon: Layers,
    title: "Technical & Behavioral Interview Framework",
    summary:
      "Navigate coding rounds, systems diagnostics, and behavioral conversations calmly without over-rehearsed scripts.",
    checklist: [
      "Clarify constraints, edge cases, and expected scale out loud before writing the first line of code.",
      "Structure past experience stories using Situation, Decision, Execution, and Measurable Result.",
      "Keep thoughtful questions ready for interviewers about codebase ownership, onboarding, and team cadence.",
    ],
  },
  {
    id: "targeting-roles",
    tag: "Strategy",
    icon: Target,
    title: "How to Shortlist High-Fit Roles Faster",
    summary:
      "Avoid spray-and-pray fatigue by filtering opportunities around domain fit, location flexibility, and growth trajectory.",
    checklist: [
      "Bookmark 5-8 strong-fit roles on HingeOut before batching tailored applications in focused 45-minute blocks.",
      "Cross-check core vs. bonus qualifications — meeting 70%+ of core criteria is typically worth an application.",
      "Track submission dates and follow official company portal status updates rather than duplicate postings.",
    ],
  },
];

export default function CareerResourcesPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="max-w-3xl">
          <Badge variant="primary" className="mb-4">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            Career Resources
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Actionable guides to turn job discovery into offers
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
            Focused preparation checklists for students, fresh graduates, and
            software or systems engineers applying directly to hiring teams.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/jobs"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              Explore Open Roles
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/jobs?type=Internship"
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              Browse Internships
            </Link>
          </div>
        </header>

        {/* Resource Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {RESOURCE_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <section
                key={guide.id}
                id={guide.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition hover:border-[#CBD5E1] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-[#4F46E5]">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <Badge variant="neutral">{guide.tag}</Badge>
                  </div>

                  <h2 className="mt-4 text-xl font-semibold text-[#0F172A]">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {guide.summary}
                  </p>

                  <ul className="mt-5 space-y-3 border-t border-[#F1F5F9] pt-4">
                    {guide.checklist.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0F172A]"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <section className="mt-12 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="text-xl font-semibold text-[#0F172A]">
                Ready to put these guides into practice?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                Browse curated software engineering, testing, and consulting roles
                or subscribe to get alerts when new opportunities drop.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Browse Jobs
              </Link>
              <Link
                href="/#job-alerts"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Get Job Updates
              </Link>
              <a
                href={SITE_CONFIG.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "softSuccess", size: "md" })}
              >
                Join WhatsApp Channel
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
