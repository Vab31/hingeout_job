import { CalendarClock, ExternalLink } from "lucide-react";

export function BookingSection() {
  const rawUrl = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() ?? "";
  const hasValidUrl =
    rawUrl.startsWith("https://") || rawUrl.startsWith("http://");
  const fallbackHref = hasValidUrl ? rawUrl : "https://cal.com";

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">
              15-minute student builder intro
            </p>
            <p className="text-xs text-slate-400">
              Pick a time that works for you—no prep required.
            </p>
          </div>
        </div>

        <a
          href={fallbackHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#07090d] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-300"
        >
          <span>Open in new tab</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {hasValidUrl ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#07090d]">
          <iframe
            src={rawUrl}
            title="Book an onboarding slot with Hingeout"
            loading="lazy"
            className="h-[600px] w-full border-0"
          />
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-[#07090d] px-6 py-16 text-center">
          <CalendarClock className="h-9 w-9 text-sky-400/80" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-slate-100">
            Inline booking embed ready
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Set <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-sky-300">NEXT_PUBLIC_BOOKING_URL</code>{" "}
            in your environment to render your live Cal.com or Calendly scheduler
            right here.
          </p>
        </div>
      )}
    </div>
  );
}
