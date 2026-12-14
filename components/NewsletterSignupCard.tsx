"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { NewsletterSubscribeForm } from "@/components/NewsletterSubscribeForm";
import { buttonStyles } from "@/components/ui/Button";
import { SITE_CONFIG } from "@/lib/site";

export function NewsletterSignupCard() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
        <NewsletterSubscribeForm
          defaultField="tech"
          submitLabel="Subscribe for job alerts"
          emailInputId="home-newsletter-email"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#15803D]">
            <MessageCircle aria-hidden="true" className="h-4.5 w-4.5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Prefer instant mobile updates?
            </p>
            <p className="text-xs text-[#475569]">
              Follow the official HingeOut WhatsApp Channel for new job drops as
              soon as they go live.
            </p>
          </div>
        </div>

        <a
          href={SITE_CONFIG.whatsappChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ variant: "softSuccess", size: "sm" })}
        >
          <span>Join WhatsApp Channel</span>
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
