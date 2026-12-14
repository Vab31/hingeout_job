import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About HingeOut",
  description:
    "Learn about HingeOut's mission to connect students, freshers, and early-career engineers with verified jobs and direct employer links.",
  alternates: {
    canonical: getCanonicalUrl("/about"),
  },
  openGraph: {
    title: "About HingeOut",
    description:
      "Learn about HingeOut's mission to connect students, freshers, and early-career engineers with verified jobs and direct employer links.",
    url: getCanonicalUrl("/about"),
  },
};

export default function AboutPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            About HingeOut
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Clear, direct job discovery for students and freshers
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
            HingeOut is built to cut through cluttered job aggregators and expired
            reposts. We curate verified internships, off-campus drives, and
            early-career roles across Software Engineering, Embedded Systems,
            Consulting &amp; Finance, Cloud &amp; IT, Data &amp; AI, and Product
            &amp; Design—always linking directly to the employer&apos;s official
            application portal.
          </p>
        </header>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">
              Direct Official Links
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Every Apply button takes you straight to the company&apos;s official
              career page—no third-party middlemen or paywalls.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">
              Structured Role Specs
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Clear summaries of eligibility, location, work mode, and core
              skills so you can decide in seconds whether a role fits.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Compass aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">
              Field-Based Alerts
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Subscribe to email updates tailored to Tech, Finance, or Non-Tech
              tracks, or follow our WhatsApp Channel for instant job drops.
            </p>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-semibold text-[#0F172A]">
            Get in touch with us
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
            Want to share a verified opening, report a closed listing, or ask a
            question about HingeOut? Reach us directly by email or on WhatsApp.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              <Mail aria-hidden="true" className="h-4 w-4" />
              <span>Contact Page</span>
            </Link>
            <a
              href={SITE_CONFIG.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "softSuccess", size: "md" })}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span>Join WhatsApp Channel</span>
            </a>
            <Link
              href="/jobs"
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              <span>Browse Jobs</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
