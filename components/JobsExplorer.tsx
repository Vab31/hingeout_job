"use client";

import { useId, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Job, JobType, WorkMode } from "@/data/jobs";
import { JobCard } from "@/components/JobCard";

interface JobsExplorerProps {
  initialJobs: Job[];
}

const WORK_MODES: Array<"All" | WorkMode> = ["All", "Remote", "Hybrid", "On-site"];
const JOB_TYPES: Array<"All" | JobType> = [
  "All",
  "Full-time",
  "Contract",
  "Part-time",
  "Internship",
];

export function JobsExplorer({ initialJobs }: JobsExplorerProps) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [workMode, setWorkMode] = useState<"All" | WorkMode>("All");
  const [jobType, setJobType] = useState<"All" | JobType>("All");

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return initialJobs.filter((job) => {
      if (workMode !== "All" && job.workMode !== workMode) return false;
      if (jobType !== "All" && job.type !== jobType) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        job.title,
        job.company,
        job.location,
        job.level,
        job.description,
        ...job.requirements,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [initialJobs, query, workMode, jobType]);

  const hasActiveFilters =
    query.trim().length > 0 || workMode !== "All" || jobType !== "All";

  const resetFilters = () => {
    setQuery("");
    setWorkMode("All");
    setJobType("All");
  };

  return (
    <div className="space-y-8">
      <search className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-5"
          aria-label="Filter jobs"
        >
          <div>
            <label
              htmlFor={searchId}
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Search roles
            </label>
            <div className="relative mt-2">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={searchId}
                name="q"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, company, skill, or location..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] pr-10 pl-10 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2 inline-flex min-h-8 min-w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Work mode
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {WORK_MODES.map((mode) => {
                  const id = `work-mode-${mode.toLowerCase()}`;
                  const checked = workMode === mode;
                  return (
                    <div key={mode}>
                      <input
                        id={id}
                        type="radio"
                        name="workMode"
                        value={mode}
                        checked={checked}
                        onChange={() => setWorkMode(mode)}
                        className="peer sr-only"
                      />
                      <label
                        htmlFor={id}
                        className={`inline-flex min-h-10 cursor-pointer items-center rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-400 ${
                          checked
                            ? "border-sky-400 bg-sky-500/15 text-sky-300"
                            : "border-slate-800 bg-[#07090d] text-slate-300 hover:border-slate-700 hover:text-white"
                        }`}
                      >
                        {mode}
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Employment type
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {JOB_TYPES.map((typeOption) => {
                  const id = `job-type-${typeOption.toLowerCase()}`;
                  const checked = jobType === typeOption;
                  return (
                    <div key={typeOption}>
                      <input
                        id={id}
                        type="radio"
                        name="jobType"
                        value={typeOption}
                        checked={checked}
                        onChange={() => setJobType(typeOption)}
                        className="peer sr-only"
                      />
                      <label
                        htmlFor={id}
                        className={`inline-flex min-h-10 cursor-pointer items-center rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-400 ${
                          checked
                            ? "border-sky-400 bg-sky-500/15 text-sky-300"
                            : "border-slate-800 bg-[#07090d] text-slate-300 hover:border-slate-700 hover:text-white"
                        }`}
                      >
                        {typeOption}
                      </label>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </form>
      </search>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-slate-400">
          Showing <span className="font-semibold text-slate-100">{filteredJobs.length}</span>{" "}
          {filteredJobs.length === 1 ? "role" : "roles"}
        </p>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        ) : null}
      </div>

      {filteredJobs.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <li key={job.slug}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0e131b]/60 p-10 text-center">
          <h2 className="text-base font-semibold text-slate-200">
            No matching roles found
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Try clearing your search query or switching work mode and job type filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
          >
            Show all {initialJobs.length} jobs
          </button>
        </div>
      )}
    </div>
  );
}
