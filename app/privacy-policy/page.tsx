import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How HingeOut collects, uses, and protects your information, including details on cookies, Google Analytics, and Google AdSense.",
  alternates: {
    canonical: getCanonicalUrl("/privacy-policy"),
  },
  openGraph: {
    title: "Privacy Policy | HingeOut",
    description:
      "How HingeOut collects, uses, and protects your information, including details on cookies, Google Analytics, and Google AdSense.",
    url: getCanonicalUrl("/privacy-policy"),
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Legal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Last updated: December 15, 2026
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
            HingeOut (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;)
            operates{" "}
            <Link
              href="/"
              className="font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              {SITE_CONFIG.url}
            </Link>{" "}
            to help students, freshers, and early-career professionals discover
            verified jobs, internships, and career resources. This Privacy Policy
            explains what information we collect, how we use it, and your choices
            regarding cookies and third-party advertising.
          </p>
        </header>

        <div className="mt-8 space-y-6">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              1. Information We Collect
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              <p>
                <strong className="text-[#0F172A]">
                  Information you provide directly:
                </strong>{" "}
                When you subscribe to our Job Alerts newsletter, you provide your
                email address and career field preferences (such as Tech,
                Finance, Non-Tech, or Product &amp; Design). If you create an
                optional student account at{" "}
                <Link
                  href="/login"
                  className="font-medium text-[#4F46E5] hover:underline"
                >
                  /login
                </Link>
                , we store your name, email address, securely hashed password,
                optional college and graduation year, saved job bookmarks, and
                application tracking notes.
              </p>
              <p>
                <strong className="text-[#0F172A]">
                  Usage and analytics data:
                </strong>{" "}
                We collect aggregate page visit counts, referral sources, job
                listing views, and outbound Apply/Share click events to understand
                which opportunities are most helpful to visitors.
              </p>
              <p>
                <strong className="text-[#0F172A]">
                  Browser storage &amp; session cookies:
                </strong>{" "}
                We use browser <code>localStorage</code> to remember your saved
                roles and notification preferences locally, and an{" "}
                <code>HttpOnly</code> session cookie if you sign in to an account.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              2. Third-Party Cookies, Google Analytics &amp; Google AdSense
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              <p>
                We use third-party services—including{" "}
                <strong className="text-[#0F172A]">Google Analytics</strong> and{" "}
                <strong className="text-[#0F172A]">Google AdSense</strong>—to
                measure traffic and display relevant advertisements.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Third-party vendors, including Google, use cookies to serve ads
                  based on a user&apos;s prior visits to HingeOut or other
                  websites on the Internet.
                </li>
                <li>
                  Google&apos;s use of advertising cookies enables it and its
                  partners to serve ads to you based on your visit to HingeOut
                  and/or other sites across the web.
                </li>
                <li>
                  You may opt out of personalized advertising at any time by
                  visiting{" "}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#4F46E5] underline underline-offset-2"
                  >
                    Google Ads Settings
                  </a>{" "}
                  or by visiting{" "}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#4F46E5] underline underline-offset-2"
                  >
                    www.aboutads.info
                  </a>
                  . You can also disable or clear cookies through your browser
                  settings.
                </li>
              </ul>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              3. How We Use Information
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569] sm:text-base">
              <li>
                Deliver job and internship alerts matching the fields you
                selected.
              </li>
              <li>
                Sync your saved roles and application status across devices when
                you sign in.
              </li>
              <li>
                Analyze site performance, broken links, and visitor engagement to
                improve our listings and guides.
              </li>
              <li>
                Protect the platform against spam, abuse, and automated scraping.
              </li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              We do not sell your personal contact details to third parties.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              4. External Company Portals &amp; Links
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              Every job listing on HingeOut links directly to an official
              employer career portal or application page, and our WhatsApp
              Channel links to WhatsApp. Once you leave HingeOut, your
              interactions are governed by the privacy policy of that third-party
              website or platform.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              5. Your Choices, Unsubscribing &amp; Contact
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              You can unsubscribe from email job alerts at any time using the
              unsubscribe link in our emails, or request access, correction, or
              deletion of your account and subscriber data by emailing{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              . You can also reach us via our{" "}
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
