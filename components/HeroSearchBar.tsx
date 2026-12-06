"use client";

import { MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export interface HeroSearchBarProps {
  locations: string[];
}

export function HeroSearchBar({ locations }: HeroSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmed = query.trim();
    if (trimmed) params.set("q", trimmed);
    if (location) params.set("location", location);
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : "/jobs");
  }

  return (
    <search aria-label="Search opportunities">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-md sm:flex sm:items-center sm:gap-2"
      >
        <div className="relative flex-1">
          <label htmlFor="hero-search-query" className="sr-only">
            Search by job title, company, or keyword
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#94A3B8]"
          />
          <input
            id="hero-search-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Job title, company, or skill (e.g. Microsoft, Python)"
            className="min-h-12 w-full rounded-xl bg-transparent py-2.5 pr-3 pl-10 text-base text-[#0F172A] placeholder:text-[#94A3B8] outline-none focus:bg-[#F8FAFC]"
          />
        </div>

        <div className="hidden h-7 w-px bg-[#E2E8F0] sm:block" aria-hidden="true" />

        <div className="relative mt-2 border-t border-[#F1F5F9] pt-2 sm:mt-0 sm:w-52 sm:border-t-0 sm:pt-0">
          <label htmlFor="hero-search-location" className="sr-only">
            Filter by location
          </label>
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#94A3B8]"
          />
          <select
            id="hero-search-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="min-h-12 w-full rounded-xl bg-transparent py-2.5 pr-3 pl-10 text-base text-[#0F172A] outline-none focus:bg-[#F8FAFC]"
          >
            <option value="">All locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-2 w-full shrink-0 sm:mt-0 sm:w-auto"
        >
          Search Jobs
        </Button>
      </form>
    </search>
  );
}
