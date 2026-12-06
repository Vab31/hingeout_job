"use client";

import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Clock,
  IndianRupee,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { TrackedApplyLink } from "@/components/TrackedApplyLink";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import { useToast } from "@/components/ui/Toast";
import type { Job } from "@/data/jobs";
import { formatJobDate, isJobExpired } from "@/data/jobs";
import { getJobCategory, getJobSkills } from "@/lib/jobs-meta";
import { useSavedJobs } from "@/lib/saved-jobs";

export interface JobCardProps {
  job: Job;
  index?: number;
}

export function JobCard({ job }: JobCardProps) {
  const expired = isJobExpired(job);
  const category = getJobCategory(job);
  const skills = getJobSkills(job, 3);
  const { isSaved, toggleSaved } = useSavedJobs();
  const { showToast } = useToast();
  const saved = isSaved(job.slug);

  function handleBookmarkToggle() {
    const nowSaved = toggleSaved(job.slug);
    showToast({
      title: nowSaved ? "Saved to your list" : "Removed from saved roles",
      description: `${job.title} at ${job.company}`,
      tone: nowSaved ? "success" : "info",
    });
  }

  return (
    <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md">
      <div>
        {/* Top Row: Company Logo + Company Name + Bookmark */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CompanyAvatar company={job.company} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A]">
                {job.company}
              </p>
              <p className="truncate text-xs text-[#94A3B8]">{category}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {expired ? (
              <Badge variant="danger">Closed</Badge>
            ) : (
              <Badge
                variant={job.type === "Internship" ? "secondary" : "primary"}
              >
                {job.type}
              </Badge>
            )}

            <button
              type="button"
              onClick={handleBookmarkToggle}
              aria-pressed={saved}
              aria-label={
                saved
                  ? `Remove ${job.title} from saved jobs`
                  : `Save ${job.title} at ${job.company}`
              }
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
                saved
                  ? "border-indigo-200 bg-indigo-50 text-[#4F46E5]"
                  : "border-[#E2E8F0] bg-white text-[#94A3B8] hover:border-[#CBD5E1] hover:text-[#0F172A]"
              }`}
            >
              <Bookmark
                aria-hidden="true"
                className={`h-4 w-4 ${saved ? "fill-[#4F46E5]" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-4 text-lg font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#4F46E5]">
          <Link
            href={`/jobs/${job.slug}`}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
          >
            {job.title}
          </Link>
        </h3>

        {/* Metadata line */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#94A3B8]" />
            {job.location} • {job.workMode}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase aria-hidden="true" className="h-3.5 w-3.5 text-[#94A3B8]" />
            {job.level}
          </span>
          {job.salary ? (
            <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
              <IndianRupee aria-hidden="true" className="h-3.5 w-3.5 text-[#16A34A]" />
              {job.salary}
            </span>
          ) : null}
        </div>

        {/* Skills preview (up to 3 pills so card stays clean) */}
        {skills.length > 0 ? (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#475569]"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
          Posted {formatJobDate(job.postedAt)}
        </span>

        <div className="flex items-center gap-2">
          <Link
            href={`/jobs/${job.slug}`}
            className={buttonStyles({ variant: "outline", size: "sm" })}
          >
            Details
            <span className="sr-only">
              for {job.title} at {job.company}
            </span>
          </Link>

          {!expired ? (
            <TrackedApplyLink
              href={job.applyUrl}
              slug={job.slug}
              label={`Card Apply — ${job.title}`}
              className={buttonStyles({ variant: "primary", size: "sm" })}
            >
              Apply
              <span className="sr-only">
                for {job.title} at {job.company} (opens in new tab)
              </span>
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </TrackedApplyLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}
