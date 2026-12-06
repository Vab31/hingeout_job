import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { getCategorySlug, type JobCategory } from "@/lib/jobs-meta";

export interface CategoryCardProps {
  name: JobCategory;
  description: string;
  count: number;
  icon: ReactNode;
  accentClass: string;
}

export function CategoryCard({
  name,
  description,
  count,
  icon,
  accentClass,
}: CategoryCardProps) {
  const categorySlug = getCategorySlug(name);

  return (
    <Link
      href={`/categories/${categorySlug}`}
      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accentClass}`}
          >
            {icon}
          </span>
          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
            {count} {count === 1 ? "role" : "roles"}
          </span>
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#0F172A] transition group-hover:text-[#4F46E5]">
          {name}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#475569]">{description}</p>
      </div>

      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] transition group-hover:translate-x-0.5">
        Explore category
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
