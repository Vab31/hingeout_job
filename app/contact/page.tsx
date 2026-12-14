import {
  ArrowUpRight,
  Clock,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { SITE_CONFIG, getCanonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact HingeOut",
  description:
    "Contact the HingeOut team for job listing corrections, employer submissions, privacy requests, or general support.",
  alternates: {
    canonical: getCanonicalUrl("/contact"),
  },
  openGraph: {
    title: "Contact HingeOut",
    description:
      "Contact the HingeOut team for job listing corrections, employer submissions, privacy requests, or general support.",
    url: getCanonicalUrl("/contact"),
  },
};

export default function ContactPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Contact Us
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Reach the HingeOut team
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
            Have a question about an opening, want to report an expired link,
            submit an off-campus drive, or request data removal? Use any of the
            channels below and we&apos;ll get back to you promptly.
          </p>
        </header>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
              <Mail aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
              Email Support
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              For listing corrections, employer partnerships, privacy or deletion
              requests, and feedback:
            </p>
            <p className="mt-3 text-sm font-semibold text-[#0F172A]">
              {SITE_CONFIG.contactEmail}
            </p>
            <div className="mt-4">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent("HingeOut Inquiry")}`}
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                <Mail aria-hidden="true" className="h-4 w-4" />
                <span>Send an email</span>
              </a>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
              Official WhatsApp Channel
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
              Follow our official WhatsApp Channel for real-time job and
              internship notifications on your phone.
            </p>
            <div className="mt-5">
              <a
                href={SITE_CONFIG.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "softSuccess", size: "sm" })}
              >
                <span>Open WhatsApp Channel</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Clock aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
              <span>Typical Response Time</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              We review listing reports and support emails within 1–2 business
              days.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <ShieldCheck
                aria-hidden="true"
                className="h-4 w-4 text-[#4F46E5]"
              />
              <span>Policies &amp; Transparency</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Review our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              ,{" "}
              <Link
                href="/terms"
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                Terms of Service
              </Link>
              , and{" "}
              <Link
                href="/about"
                className="font-medium text-[#4F46E5] underline underline-offset-2"
              >
                About HingeOut
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
