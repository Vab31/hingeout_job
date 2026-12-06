"use client";

import { Bookmark, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import {
  type ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useMemo, useState } from "react";
import { JobCard } from "@/components/JobCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import type { Job, JobType, WorkMode } from "@/data/jobs";
import { isJobExpired } from "@/data/jobs";
import { JOB_CATEGORIES, getJobCategory } from "@/lib/jobs-meta";
import { useSavedJobs } from "@/lib/saved-jobs";

export interface JobsExplorerProps {
  initialJobs: Job[];
}

type SortOption = "open-first" | "newest" | "company";

const PAGE_SIZE = 6;
const WORK_MODES: Array<"All" | WorkMode> = ["All", "Remote", "Hybrid", "On-site"];
const JOB_TYPES: Array<"All" | JobType> = [
  "All",
  "Full-time",
  "Internship",
  "Part-time",
  "Contract",
];

export function JobsExplorer({ initialJobs }: JobsExplorerProps) {
  const searchParams = useSearchParams();
  return (
    <JobsExplorerInner
      key={searchParams.toString()}
      initialJobs={initialJobs}
      searchParams={searchParams}
    />
  );
}

function JobsExplorerInner({
  initialJobs,
  searchParams,
}: JobsExplorerProps & { searchParams: ReadonlyURLSearchParams }) {
  const router = useRouter();
  const { isSaved, savedCount } = useSavedJobs();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [locationFilter, setLocationFilter] = useState(
    () => searchParams.get("location") ?? "All",
  );
  const [workMode, setWorkMode] = useState<"All" | WorkMode>(
    () => (searchParams.get("mode") as WorkMode) || "All",
  );
  const [jobType, setJobType] = useState<"All" | JobType>(
    () => (searchParams.get("type") as JobType) || "All",
  );
  const [jobLevel, setJobLevel] = useState(
    () => searchParams.get("level") ?? "All",
  );
  const [categoryFilter, setCategoryFilter] = useState(
    () => searchParams.get("category") ?? "All",
  );
  const [savedOnly, setSavedOnly] = useState(
    () => searchParams.get("saved") === "1",
  );
  const [hideClosed, setHideClosed] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("open-first");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const availableLocations = useMemo(
    () =>
      Array.from(new Set(initialJobs.map((job) => job.location))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [initialJobs],
  );

  const availableLevels = useMemo(
    () =>
      Array.from(new Set(initialJobs.map((job) => job.level))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [initialJobs],
  );

  const filteredJobs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    const matched = initialJobs.filter((job) => {
      if (hideClosed && isJobExpired(job)) return false;
      if (savedOnly && !isSaved(job.slug)) return false;
      if (locationFilter !== "All" && job.location !== locationFilter) return false;
      if (workMode !== "All" && job.workMode !== workMode) return false;
      if (jobType !== "All" && job.type !== jobType) return false;
      if (jobLevel !== "All" && job.level !== jobLevel) return false;
      if (categoryFilter !== "All" && getJobCategory(job) !== categoryFilter) {
        return false;
      }

      if (!trimmed) return true;
      const haystack = `${job.title} ${job.company} ${job.location} ${job.description} ${job.requirements.join(" ")}`.toLowerCase();
      return haystack.includes(trimmed);
    });

    return [...matched].sort((a, b) => {
      if (sortBy === "company") {
        return (
          a.company.localeCompare(b.company) ||
          b.postedAt.localeCompare(a.postedAt)
        );
      }
      if (sortBy === "open-first") {
        const aExpired = isJobExpired(a) ? 1 : 0;
        const bExpired = isJobExpired(b) ? 1 : 0;
        if (aExpired !== bExpired) return aExpired - bExpired;
      }
      return b.postedAt.localeCompare(a.postedAt);
    });
  }, [
    initialJobs,
    hideClosed,
    savedOnly,
    isSaved,
    locationFilter,
    workMode,
    jobType,
    jobLevel,
    categoryFilter,
    query,
    sortBy,
  ]);

  const visibleJobs = filteredJobs.slice(0, visibleCount);
  const hasMore = visibleJobs.length < filteredJobs.length;

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (locationFilter !== "All" ? 1 : 0) +
    (workMode !== "All" ? 1 : 0) +
    (jobType !== "All" ? 1 : 0) +
    (jobLevel !== "All" ? 1 : 0) +
    (categoryFilter !== "All" ? 1 : 0) +
    (savedOnly ? 1 : 0) +
    (hideClosed ? 1 : 0);

  function resetAllFilters() {
    setQuery("");
    setLocationFilter("All");
    setWorkMode("All");
    setJobType("All");
    setJobLevel("All");
    setCategoryFilter("All");
    setSavedOnly(false);
    setHideClosed(false);
    setVisibleCount(PAGE_SIZE);
    if (searchParams.toString()) {
      router.replace("/jobs", { scroll: false });
    }
  }

  const filterControls = (
    <div className="space-y-4">
      <Select
        id="filter-location"
        label="Location"
        leadingIcon={<MapPin className="h-4 w-4" />}
        value={locationFilter}
        onChange={(event) => {
          setLocationFilter(event.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        <option value="All">All locations</option>
        {availableLocations.map((loc) => (
          <option key={loc} value={loc}>
            {loc}
          </option>
        ))}
      </Select>

      <Select
        id="filter-category"
        label="Category"
        value={categoryFilter}
        onChange={(event) => {
          setCategoryFilter(event.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        <option value="All">All categories</option>
        {JOB_CATEGORIES.map((cat) => (
          <option key={cat.name} value={cat.name}>
            {cat.name}
          </option>
        ))}
      </Select>

      <Select
        id="filter-type"
        label="Employment type"
        value={jobType}
        onChange={(event) => {
          setJobType(event.target.value as "All" | JobType);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        {JOB_TYPES.map((typeOption) => (
          <option key={typeOption} value={typeOption}>
            {typeOption === "All" ? "All types" : typeOption}
          </option>
        ))}
      </Select>

      <Select
        id="filter-level"
        label="Experience level"
        value={jobLevel}
        onChange={(event) => {
          setJobLevel(event.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        <option value="All">All experience levels</option>
        {availableLevels.map((levelOption) => (
          <option key={levelOption} value={levelOption}>
            {levelOption}
          </option>
        ))}
      </Select>

      <Select
        id="filter-mode"
        label="Work mode"
        value={workMode}
        onChange={(event) => {
          setWorkMode(event.target.value as "All" | WorkMode);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        {WORK_MODES.map((modeOption) => (
          <option key={modeOption} value={modeOption}>
            {modeOption === "All" ? "All work modes" : modeOption}
          </option>
        ))}
      </Select>

      <div className="space-y-2.5 border-t border-[#F1F5F9] pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A]">
          <span className="inline-flex items-center gap-2">
            <Bookmark aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
            Saved only ({savedCount})
          </span>
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(event) => {
              setSavedOnly(event.target.checked);
              setVisibleCount(PAGE_SIZE);
            }}
            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4F46E5]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A]">
          <span>Hide closed listings</span>
          <input
            type="checkbox"
            checked={hideClosed}
            onChange={(event) => {
              setHideClosed(event.target.checked);
              setVisibleCount(PAGE_SIZE);
            }}
            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#4F46E5]"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Search & Sort Bar */}
      <search aria-label="Filter job opportunities">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
          <div className="grid gap-3 md:grid-cols-12 md:items-center">
            <div className="md:col-span-6">
              <label htmlFor="jobs-search-input" className="sr-only">
                Search jobs by role, company, skill, or location
              </label>
              <Input
                id="jobs-search-input"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search title, company, Python, Pune..."
                leadingIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="md:col-span-4">
              <Select
                id="jobs-sort-select"
                aria-label="Sort job listings"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
              >
                <option value="open-first">Sort: Open roles first</option>
                <option value="newest">Sort: Newest posted</option>
                <option value="company">Sort: Company (A–Z)</option>
              </Select>
            </div>

            <div className="flex items-center gap-2 md:col-span-2 lg:hidden">
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
                <span>
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </Button>
            </div>

            {activeFilterCount > 0 ? (
              <div className="hidden justify-end lg:col-span-2 lg:flex">
                <Button variant="ghost" size="sm" onClick={resetAllFilters}>
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                  Clear all
                </Button>
              </div>
            ) : null}
          </div>

          {/* Active Quick Chips + Result summary */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3.5 text-sm">
            <p className="text-[#475569]">
              Showing{" "}
              <span className="font-semibold text-[#0F172A]">
                {filteredJobs.length}
              </span>{" "}
              {filteredJobs.length === 1 ? "opportunity" : "opportunities"}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              {jobType !== "All" ? <Badge variant="secondary">{jobType}</Badge> : null}
              {categoryFilter !== "All" ? (
                <Badge variant="primary">{categoryFilter}</Badge>
              ) : null}
              {locationFilter !== "All" ? (
                <Badge variant="neutral">{locationFilter}</Badge>
              ) : null}
              {jobLevel !== "All" ? (
                <Badge variant="neutral">{jobLevel}</Badge>
              ) : null}
              {savedOnly ? <Badge variant="primary">Saved</Badge> : null}
            </div>
          </div>
        </div>
      </search>

      {/* Main Grid: Desktop Sidebar Filter Panel + Results */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label="Job filters"
          className="hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs lg:col-span-3 lg:block"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0F172A]">Refine results</h2>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] cursor-pointer"
              >
                Reset
              </button>
            ) : null}
          </div>
          {filterControls}
        </aside>

        <div className="lg:col-span-9">
          {visibleJobs.length > 0 ? (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {visibleJobs.map((job, idx) => (
                  <JobCard key={job.slug} job={job} index={idx} />
                ))}
              </div>

              {hasMore ? (
                <div className="mt-8 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Load more opportunities ({filteredJobs.length - visibleJobs.length}{" "}
                    remaining)
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              title="No matching opportunities found"
              description="Try broadening your search keyword, switching location, or clearing active filters to see all available roles."
              action={
                <Button variant="primary" size="md" onClick={resetAllFilters}>
                  Clear all filters
                </Button>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer via Native <dialog> Modal */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter opportunities"
        description="Narrow down roles by location, category, type, and experience."
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetAllFilters();
              }}
            >
              Reset all
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredJobs.length} results
            </Button>
          </>
        }
      >
        {filterControls}
      </Modal>
    </div>
  );
}
