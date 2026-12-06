"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { buildTrackedShareUrl, trackJobEvent } from "@/lib/tracking";

interface ShareButtonsProps {
  slug: string;
  title: string;
  company: string;
  url: string;
}

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function ShareButtons({ slug, title, company, url }: ShareButtonsProps) {
  const { showToast } = useToast();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMessageRef = useRef("");

  const trackedCopyUrl = buildTrackedShareUrl(url, "share");
  const trackedLinkedinUrl = buildTrackedShareUrl(url, "linkedin");
  const captionWithUrl = `${title} at ${company} — apply directly on HingeOut: ${trackedCopyUrl}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    trackedLinkedinUrl,
  )}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (ok: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const nextMsg = ok ? "Copied to clipboard" : "Press Ctrl+C to copy";
    const resolved =
      lastMessageRef.current === nextMsg ? `${nextMsg}\u00A0` : nextMsg;
    lastMessageRef.current = resolved;
    setCopyState(ok ? "copied" : "failed");
    setStatusMessage(resolved);
    showToast({
      title: ok ? "Job caption copied" : "Copy manually",
      description: ok
        ? "Tracked link & caption ready to paste."
        : "Clipboard access blocked by browser.",
      tone: ok ? "success" : "error",
    });
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMessage("");
    }, 2400);
  };

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(captionWithUrl);
        ok = true;
      } else {
        ok = legacyCopy(captionWithUrl);
      }
    } catch {
      try {
        ok = legacyCopy(captionWithUrl);
      } catch {
        ok = false;
      }
    }

    announce(ok);
    if (ok) {
      trackJobEvent({
        event: "job_share_click",
        slug,
        label: "copy_caption",
        targetUrl: trackedCopyUrl,
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-medium text-[#0F172A] transition hover:border-[#CBD5E1] hover:bg-[#F1F5F9] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
        >
          {copyState === "copied" ? (
            <Check aria-hidden="true" className="h-4 w-4 text-[#16A34A]" />
          ) : (
            <Copy aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
          )}
          <span>{copyState === "copied" ? "Copied link" : "Copy share caption"}</span>
        </button>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackJobEvent({
              event: "job_share_click",
              slug,
              label: "linkedin",
              targetUrl: trackedLinkedinUrl,
            })
          }
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#475569] transition hover:border-[#CBD5E1] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
        >
          <span>Share on LinkedIn</span>
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`text-xs font-medium transition-opacity duration-150 ${
          copyState === "idle"
            ? "sr-only"
            : copyState === "copied"
              ? "text-[#16A34A]"
              : "text-[#DC2626]"
        }`}
      >
        {statusMessage}
      </p>
    </div>
  );
}
