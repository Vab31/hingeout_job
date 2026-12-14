import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#0F172A]"
            >
              <Image
                src="/images/hingeout-logo.svg"
                alt=""
                width={28}
                height={28}
                unoptimized
                className="h-7 w-7 rounded-lg"
              />
              <span>HingeOut</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#475569]">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Opportunities
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link href="/jobs" className="transition hover:text-[#4F46E5]">
                    Explore Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/jobs?type=Internship"
                    className="transition hover:text-[#4F46E5]"
                  >
                    Internships
                  </Link>
                </li>
                <li>
                  <Link
                    href="/jobs?type=Full-time"
                    className="transition hover:text-[#4F46E5]"
                  >
                    Full-time Roles
                  </Link>
                </li>
                <li>
                  <Link
                    href="/jobs?saved=1"
                    className="transition hover:text-[#4F46E5]"
                  >
                    Saved Roles
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Resources
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link href="/resources" className="transition hover:text-[#4F46E5]">
                    Career Guides
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition hover:text-[#4F46E5]">
                    About HingeOut
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition hover:text-[#4F46E5]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#job-alerts"
                    className="transition hover:text-[#4F46E5]"
                  >
                    Job Alerts
                  </Link>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#16A34A]"
                  >
                    WhatsApp Channel
                  </a>
                </li>
                <li>
                  <Link href="/#faq" className="transition hover:text-[#4F46E5]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Legal &amp; Platform
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link
                    href="/privacy-policy"
                    className="transition hover:text-[#4F46E5]"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-[#4F46E5]">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-[#4F46E5]">
                    Analytics Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/sitemap.xml" className="transition hover:text-[#4F46E5]">
                    Sitemap
                  </Link>
                </li>
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="break-all transition hover:text-[#4F46E5]"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#E2E8F0] pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#475569]">
            © {year} {SITE_CONFIG.name}. Verified opportunities &amp; career discovery.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[#475569]">
            <Link href="/about" className="transition hover:text-[#4F46E5]">
              About
            </Link>
            <Link href="/contact" className="transition hover:text-[#4F46E5]">
              Contact
            </Link>
            <Link
              href="/privacy-policy"
              className="transition hover:text-[#4F46E5]"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-[#4F46E5]">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
