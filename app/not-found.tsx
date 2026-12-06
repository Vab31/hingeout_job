import { ArrowLeft, Briefcase, SearchX } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <section className="flex flex-1 items-center justify-center bg-[#F8FAFC] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs sm:p-10">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-[#4F46E5]"
        >
          <SearchX className="h-6 w-6" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          404 — Page not found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
          This link may be outdated or the role may have moved. Browse open
          opportunities or head back to the HingeOut homepage.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/jobs"
            className={buttonStyles({ variant: "primary", size: "md" })}
          >
            <Briefcase aria-hidden="true" className="h-4 w-4" />
            Explore Open Jobs
          </Link>
          <Link
            href="/"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
