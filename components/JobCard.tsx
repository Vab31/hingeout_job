import Link from "next/link";
import { ArrowUpRight, Briefcase, Calendar, MapPin } from "lucide-react";
import { TrackedApplyLink } from "@/components/TrackedApplyLink";
import { formatJobDate, isJobExpired, type Job } from "@/data/jobs";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const expired = isJobExpired(job);

  return (
    <article className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 transition-colors hover:border-sky-400/40 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
              {job.workMode}
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">
              {job.type}
            </span>
            {expired ? (
              <span className="inline-flex items-center rounded-full border border-slate-600 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                Closed
              </span>
            ) : null}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <time dateTime={job.postedAt}>{formatJobDate(job.postedAt)}</time>
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-100">
          <Link
            href={`/jobs/${job.slug}`}
            className="rounded-sm transition-colors hover:text-sky-300"
          >
            {job.title}
          </Link>
        </h3>

        <p className="mt-1 text-sm font-medium text-slate-300">{job.company}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{job.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{job.level}</span>
          </span>
        </div>

        {job.salary ? (
          <p className="mt-3 text-sm font-medium text-slate-200">{job.salary}</p>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
        <Link
          href={`/jobs/${job.slug}`}
          className="inline-flex min-h-10 items-center text-sm font-medium text-slate-300 transition-colors hover:text-sky-300"
        >
          View details
          <span className="sr-only">
            {" "}
            for {job.title} at {job.company}
          </span>
        </Link>

        {expired ? (
          <Link
            href={`/jobs/${job.slug}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <span>Closed</span>
            <span className="sr-only">
              {" "}
              — view {job.title} at {job.company}
            </span>
          </Link>
        ) : (
          <TrackedApplyLink
            slug={job.slug}
            href={job.applyUrl}
            label="Apply (card)"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
          >
            <span>Apply</span>
            <span className="sr-only">
              {" "}
              for {job.title} at {job.company}
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </TrackedApplyLink>
        )}
      </div>
    </article>
  );
}
