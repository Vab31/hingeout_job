"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

interface ShareButtonsProps {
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

export function ShareButtons({ title, company, url }: ShareButtonsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMessageRef = useRef("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const caption = `${title} at ${company} — open role on Hingeout`;
  const captionWithUrl = `${caption}\n${url}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(captionWithUrl)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(caption)}`;

  const announce = (ok: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    let message = ok ? "Copied" : "Copy failed";
    if (message === lastMessageRef.current) {
      message += "\u00A0";
    }
    lastMessageRef.current = message;
    setCopyState(ok ? "copied" : "failed");
    setStatusMessage("");
    requestAnimationFrame(() => {
      setStatusMessage(message);
    });
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMessage("");
    }, 2200);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(captionWithUrl);
        announce(true);
        return;
      }
      announce(legacyCopy(captionWithUrl));
    } catch {
      try {
        announce(legacyCopy(captionWithUrl));
      } catch {
        announce(false);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative inline-flex items-center">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-10 min-w-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800"
          >
            {copyState === "copied" ? (
              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 text-sky-300" aria-hidden="true" />
            )}
            <span>{copyState === "copied" ? "Copied caption" : "Copy caption"}</span>
          </button>

          <span
            role="status"
            aria-live="polite"
            className={`pointer-events-none ml-2.5 text-xs font-medium transition-opacity duration-150 ${
              copyState === "idle"
                ? "opacity-0"
                : copyState === "copied"
                  ? "text-emerald-300 opacity-100"
                  : "text-rose-300 opacity-100"
            }`}
          >
            {statusMessage}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
        >
          <span>WhatsApp</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:text-sky-300"
        >
          <span>LinkedIn</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-400/40 hover:text-indigo-300"
        >
          <span>Telegram</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
