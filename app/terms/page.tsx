import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing the use of HingeOut's curated job listings, career guides, student accounts, and job alert services.",
  alternates: {
    canonical: getCanonicalUrl("/terms"),
  },
  openGraph: {
    title: "Terms of Service | HingeOut",
    description:
      "Terms and conditions governing the use of HingeOut's curated job listings, career guides, student accounts, and job alert services.",
    url: getCanonicalUrl("/terms"),
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Legal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Last updated: December 15, 2026
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
            By accessing or using HingeOut (
            <Link
              href="/"
              className="font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              {SITE_CONFIG.url}
            </Link>
            ), you agree to be bound by these Terms of Service and our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-[#4F46E5] underline underline-offset-2"
            >
              Privacy Policy
            </Link>
            . If you do not agree with these terms, please do not use the site.
          </p>
        </header>

        <div className="mt-8 space-y-6">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              1. Nature of Service
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              HingeOut is an informational career discovery platform that curates
              publicly announced jobs, internships, off-campus drives, and
              application guides. We link directly to official company hiring
              portals. HingeOut is not an employer, staffing agency, or hiring
              intermediary, and we do not participate in recruitment decisions or
              guarantee interviews or job offers.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              2. Listing Accuracy &amp; External Portals
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              While we strive to keep role summaries, locations, compensation
              ranges, and eligibility notes accurate and current, hiring
              companies may modify, pause, or close openings at any time without
              notice. Always review the official employer job posting before
              submitting an application. We are not responsible for the content,
              availability, or practices of external websites linked from
              HingeOut.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              3. Student Accounts &amp; Acceptable Use
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569] sm:text-base">
              <li>
                You are responsible for maintaining the confidentiality of your
                HingeOut account password and any activity under your account.
              </li>
              <li>
                You agree not to misuse the platform, attempt unauthorized access,
                submit spam, or run automated scrapers that degrade site
                availability.
              </li>
              <li>
                We reserve the right to suspend accounts or block traffic that
                violates these terms.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              4. Intellectual Property
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              HingeOut&apos;s site design, editorial summaries, and career guides
              are owned by HingeOut. Company names, job titles, and third-party
              trademarks mentioned in listings remain the property of their
              respective employers and are referenced strictly for informational
              identification.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              5. Disclaimer &amp; Limitation of Liability
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              HingeOut is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind. To the
              fullest extent permitted by law, HingeOut shall not be liable for
              any indirect, incidental, or consequential damages arising from your
              use of the site or reliance on third-party job postings.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              6. Updates &amp; Contact
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              We may update these Terms of Service from time to time; the
              &ldquo;Last updated&rdquo; date above reflects the latest revision.
              For questions or takedown requests, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                {SITE_CONFIG.contactEmail}
              </a>{" "}
              or visit our{" "}
              <Link
                href="/contact"
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
