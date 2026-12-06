import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export function Footer() {
  const year = new Date().getUTCFullYear();

  return (
    <footer className="border-t border-slate-800/80 bg-[#07090d]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-semibold text-slate-100"
            >
              <Image
                src="/images/hingeout-logo.svg"
                alt=""
                width={26}
                height={26}
                className="h-6 w-6 rounded-md"
              />
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm text-slate-400">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Platform
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/jobs" className="transition-colors hover:text-sky-300">
                  Browse jobs
                </Link>
              </li>
              <li>
                <Link
                  href="/#latest-jobs"
                  className="transition-colors hover:text-sky-300"
                >
                  Latest opportunities
                </Link>
              </li>
              <li>
                <Link href="/#about" className="transition-colors hover:text-sky-300">
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#early-access"
                  className="transition-colors hover:text-sky-300"
                >
                  Job alerts
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="transition-colors hover:text-sky-300">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Resources
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-sky-300"
                >
                  Analytics
                </Link>
              </li>
              <li>
                <Link
                  href="/sitemap.xml"
                  className="transition-colors hover:text-sky-300"
                >
                  Sitemap
                </Link>
              </li>
              <li>
                <Link
                  href="/robots.txt"
                  className="transition-colors hover:text-sky-300"
                >
                  Robots.txt
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="transition-colors hover:text-sky-300"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Built for students, freshers &amp; early-career job seekers.</p>
        </div>
      </div>
    </footer>
  );
}
